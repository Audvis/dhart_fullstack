from datetime import datetime, timezone
from flask import Blueprint, jsonify, request
from ..shared.decorators import require_api_key, require_user
from ...extensions import db
from .models import Game, GameSession
from .services import GameService, GameValidationError
from ..economy.services import EconomyService

games_bp = Blueprint('games', __name__)


@games_bp.route('/', methods=['GET'])
@require_api_key
def list_games():
    games = Game.query.filter_by(is_active=True).all()
    return jsonify([g.to_dict() for g in games])


@games_bp.route('/<int:game_id>', methods=['GET'])
@require_api_key
def get_game(game_id):
    game = Game.query.get_or_404(game_id)
    return jsonify(game.to_dict())


@games_bp.route('/sessions', methods=['POST'])
@require_api_key
@require_user
def start_session(wp_user_id):
    data = request.get_json(silent=True) or {}
    game_id = data.get('game_id')
    if not game_id:
        return jsonify({'error': 'game_id es requerido'}), 400

    game = Game.query.get_or_404(game_id)
    if not game.is_active:
        return jsonify({'error': 'Juego no disponible'}), 400

    # Abandonar sesiones viejas que quedaron colgadas
    stale_sessions = GameSession.query.filter_by(
        wp_user_id=wp_user_id, game_id=game_id, status='in_progress'
    ).all()
    for s in stale_sessions:
        s.status = 'abandoned'
        s.completed_at = datetime.now(timezone.utc)
    if stale_sessions:
        db.session.flush()

    session = GameSession(
        wp_user_id=wp_user_id,
        game_id=game_id,
    )
    db.session.add(session)
    db.session.commit()

    return jsonify(session.to_dict()), 201


@games_bp.route('/sessions/<int:session_id>/complete', methods=['PUT'])
@require_api_key
@require_user
def complete_session(wp_user_id, session_id):
    session = GameSession.query.get_or_404(session_id)

    if session.wp_user_id != wp_user_id:
        return jsonify({'error': 'Sesion no pertenece a este usuario'}), 403

    if session.status != 'in_progress':
        return jsonify({'error': 'Sesion ya fue completada'}), 400

    data = request.get_json(silent=True) or {}
    game = session.game

    # Validar tipos antes del anti-cheat: valores no numericos causarian un 500
    result = data.get('result', 'lose')
    if result not in ('win', 'lose'):
        return jsonify({'error': 'result invalido'}), 400

    score = data.get('score', 0)
    if not isinstance(score, (int, float)) or isinstance(score, bool) or score < 0:
        return jsonify({'error': 'score invalido'}), 400

    game_data = data.get('game_data', {})
    if not isinstance(game_data, dict):
        return jsonify({'error': 'game_data invalido'}), 400

    # Validacion anti-cheat
    try:
        GameService.validate_game_result(game, session, data)
    except GameValidationError as e:
        return jsonify({'error': str(e)}), 400
    points, credits = GameService.calculate_rewards(game, result, score, game_data)

    # Actualizar sesion
    session.status = 'completed'
    session.score = score
    session.result = result
    session.game_data = game_data
    session.completed_at = datetime.now(timezone.utc)
    session.points_earned = points
    session.credits_earned = credits

    # Otorgar recompensas
    wallet = None
    if points > 0:
        level_name = game_data.get('level_name', '')
        desc = f'Recompensa por {game.name} - Nivel {game_data.get("level", "")} {level_name}'.strip()
        wallet, _ = EconomyService.add_points(
            wp_user_id, points, 'game_reward',
            desc,
            reference_type='game_session', reference_id=session.id,
        )
    if credits > 0:
        wallet, _ = EconomyService.add_credits(
            wp_user_id, credits, 'game_reward',
            f'Creditos por {game.name}',
            reference_type='game_session', reference_id=session.id,
        )

    if not wallet:
        wallet = EconomyService.get_or_create_wallet(wp_user_id)

    db.session.commit()

    return jsonify({
        'session': session.to_dict(),
        'wallet': wallet.to_dict(),
    })


@games_bp.route('/sessions', methods=['GET'])
@require_api_key
@require_user
def list_sessions(wp_user_id):
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    per_page = min(per_page, 100)

    query = GameSession.query.filter_by(wp_user_id=wp_user_id)

    game_id = request.args.get('game_id', type=int)
    if game_id:
        query = query.filter_by(game_id=game_id)

    status = request.args.get('status')
    if status:
        query = query.filter_by(status=status)

    query = query.order_by(GameSession.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'sessions': [s.to_dict() for s in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
    })


@games_bp.route('/sessions/<int:session_id>', methods=['GET'])
@require_api_key
@require_user
def get_session(wp_user_id, session_id):
    session = GameSession.query.get_or_404(session_id)
    if session.wp_user_id != wp_user_id:
        return jsonify({'error': 'Sesion no pertenece a este usuario'}), 403
    return jsonify(session.to_dict())
