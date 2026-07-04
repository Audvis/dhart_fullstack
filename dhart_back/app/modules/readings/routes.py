from flask import Blueprint, jsonify, request, current_app
from ..shared.decorators import require_api_key, require_user
from ...extensions import db
from .models import ReadingType, ReadingSession
from ..economy.services import EconomyService, InsufficientBalanceError, FreeTrialLimitError
from .services import AIReadingService

readings_bp = Blueprint('readings', __name__)


@readings_bp.route('/types', methods=['GET'])
@require_api_key
def list_reading_types():
    types = ReadingType.query.filter_by(is_active=True).all()
    return jsonify([t.to_dict() for t in types])


@readings_bp.route('/types/<int:type_id>', methods=['GET'])
@require_api_key
def get_reading_type(type_id):
    reading_type = ReadingType.query.get_or_404(type_id)
    return jsonify(reading_type.to_dict())


@readings_bp.route('/sessions', methods=['POST'])
@require_api_key
@require_user
def create_reading(wp_user_id):
    data = request.get_json(silent=True) or {}
    reading_type_id = data.get('reading_type_id')
    user_input = data.get('user_input', {})
    if not isinstance(user_input, dict):
        return jsonify({'error': 'user_input debe ser un objeto'}), 400

    if not reading_type_id:
        return jsonify({'error': 'reading_type_id es requerido'}), 400

    reading_type = ReadingType.query.get_or_404(reading_type_id)
    if not reading_type.is_active:
        return jsonify({'error': 'Tipo de lectura no disponible'}), 400

    wallet = EconomyService.get_or_create_wallet(wp_user_id)

    # Determinar si es trial gratis o con creditos
    was_free_trial = False
    credits_consumed = 0

    if (reading_type.is_free_trial_eligible and
            wallet.free_readings_used < wallet.free_readings_limit):
        try:
            EconomyService.use_free_trial(wp_user_id)
            was_free_trial = True
        except FreeTrialLimitError:
            pass

    # Solo deducir si el tipo tiene costo; un costo 0 es una lectura gratuita
    if not was_free_trial and reading_type.credits_cost > 0:
        try:
            EconomyService.deduct_credits(
                wp_user_id, reading_type.credits_cost, 'reading_consumption',
                f'Lectura: {reading_type.name}',
                reference_type='reading_session',
            )
            credits_consumed = reading_type.credits_cost
        except InsufficientBalanceError:
            wallet = EconomyService.get_or_create_wallet(wp_user_id)
            return jsonify({
                'error': 'Creditos insuficientes',
                'free_remaining': max(0, wallet.free_readings_limit - wallet.free_readings_used),
                'credits_balance': wallet.credits_balance,
                'credits_needed': reading_type.credits_cost,
            }), 402

    # Verificacion explicita: si el tipo tiene costo, debe haberse usado trial
    # gratis o deducido creditos antes de generar la lectura
    if not was_free_trial and reading_type.credits_cost > 0 and credits_consumed <= 0:
        return jsonify({'error': 'No se pudo procesar el pago para la lectura'}), 402

    # Crear sesion
    session = ReadingSession(
        wp_user_id=wp_user_id,
        reading_type_id=reading_type_id,
        was_free_trial=was_free_trial,
        credits_consumed=credits_consumed,
        user_input=user_input,
        status='pending',
    )
    db.session.add(session)
    db.session.flush()

    # Llamar a AI
    try:
        ai_response = AIReadingService.perform_reading(reading_type, user_input)
        session.ai_response = ai_response
        session.status = 'completed'
    except Exception as e:
        session.status = 'failed'
        session.ai_response = None
        db.session.commit()

        # Reembolsar creditos si fallo
        if credits_consumed > 0:
            EconomyService.add_credits(
                wp_user_id, credits_consumed, 'system_adjustment',
                f'Reembolso por lectura fallida: {reading_type.name}',
                reference_type='reading_session', reference_id=session.id,
            )
            db.session.commit()

        current_app.logger.error(f'Error en lectura AI: {str(e)}')
        return jsonify({'error': 'Error interno al procesar la lectura. Intente de nuevo mas tarde.'}), 500

    db.session.commit()

    wallet = EconomyService.get_or_create_wallet(wp_user_id)
    return jsonify({
        'session': session.to_dict(),
        'wallet': wallet.to_dict(),
    }), 201


@readings_bp.route('/sessions', methods=['GET'])
@require_api_key
@require_user
def list_readings(wp_user_id):
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    per_page = min(per_page, 100)

    query = ReadingSession.query.filter_by(wp_user_id=wp_user_id)

    reading_type_id = request.args.get('reading_type_id', type=int)
    if reading_type_id:
        query = query.filter_by(reading_type_id=reading_type_id)

    query = query.order_by(ReadingSession.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'sessions': [s.to_dict() for s in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
    })


@readings_bp.route('/sessions/<int:session_id>', methods=['GET'])
@require_api_key
@require_user
def get_reading(wp_user_id, session_id):
    session = ReadingSession.query.get_or_404(session_id)
    if session.wp_user_id != wp_user_id:
        return jsonify({'error': 'Sesion no pertenece a este usuario'}), 403
    return jsonify(session.to_dict())
