from ..extensions import db
from ..models.user_wallet import UserWallet
from ..models.point_transaction import PointTransaction
from ..models.credit_transaction import CreditTransaction


class InsufficientBalanceError(Exception):
    pass


class FreeTiralLimitError(Exception):
    pass


class EconomyService:

    @staticmethod
    def get_or_create_wallet(wp_user_id):
        wallet = UserWallet.query.filter_by(wp_user_id=wp_user_id).first()
        if not wallet:
            wallet = UserWallet(wp_user_id=wp_user_id)
            db.session.add(wallet)
            db.session.flush()
        return wallet

    @staticmethod
    def add_points(wp_user_id, amount, transaction_type, description,
                   reference_type=None, reference_id=None):
        if not isinstance(amount, (int, float)) or amount <= 0:
            raise ValueError('amount must be a positive number')
        wallet = EconomyService.get_or_create_wallet(wp_user_id)
        wallet.points_balance += amount
        transaction = PointTransaction(
            wp_user_id=wp_user_id,
            amount=amount,
            balance_after=wallet.points_balance,
            transaction_type=transaction_type,
            reference_type=reference_type,
            reference_id=reference_id,
            description=description,
        )
        db.session.add(transaction)
        db.session.flush()
        return wallet, transaction

    @staticmethod
    def deduct_points(wp_user_id, amount, transaction_type, description,
                      reference_type=None, reference_id=None):
        if not isinstance(amount, (int, float)) or amount <= 0:
            raise ValueError('amount must be a positive number')
        wallet = EconomyService.get_or_create_wallet(wp_user_id)
        if wallet.points_balance < amount:
            raise InsufficientBalanceError(
                f'Puntos insuficientes. Balance: {wallet.points_balance}, requerido: {amount}'
            )
        wallet.points_balance -= amount
        transaction = PointTransaction(
            wp_user_id=wp_user_id,
            amount=-amount,
            balance_after=wallet.points_balance,
            transaction_type=transaction_type,
            reference_type=reference_type,
            reference_id=reference_id,
            description=description,
        )
        db.session.add(transaction)
        db.session.flush()
        return wallet, transaction

    @staticmethod
    def add_credits(wp_user_id, amount, transaction_type, description,
                    reference_type=None, reference_id=None):
        if not isinstance(amount, (int, float)) or amount <= 0:
            raise ValueError('amount must be a positive number')
        wallet = EconomyService.get_or_create_wallet(wp_user_id)
        wallet.credits_balance += amount
        transaction = CreditTransaction(
            wp_user_id=wp_user_id,
            amount=amount,
            balance_after=wallet.credits_balance,
            transaction_type=transaction_type,
            reference_type=reference_type,
            reference_id=reference_id,
            description=description,
        )
        db.session.add(transaction)
        db.session.flush()
        return wallet, transaction

    @staticmethod
    def deduct_credits(wp_user_id, amount, transaction_type, description,
                       reference_type=None, reference_id=None):
        if not isinstance(amount, (int, float)) or amount <= 0:
            raise ValueError('amount must be a positive number')
        wallet = EconomyService.get_or_create_wallet(wp_user_id)
        if wallet.credits_balance < amount:
            raise InsufficientBalanceError(
                f'Creditos insuficientes. Balance: {wallet.credits_balance}, requerido: {amount}'
            )
        wallet.credits_balance -= amount
        transaction = CreditTransaction(
            wp_user_id=wp_user_id,
            amount=-amount,
            balance_after=wallet.credits_balance,
            transaction_type=transaction_type,
            reference_type=reference_type,
            reference_id=reference_id,
            description=description,
        )
        db.session.add(transaction)
        db.session.flush()
        return wallet, transaction

    @staticmethod
    def use_free_trial(wp_user_id):
        wallet = EconomyService.get_or_create_wallet(wp_user_id)
        if wallet.free_readings_used >= wallet.free_readings_limit:
            raise FreeTiralLimitError(
                f'Limite de lecturas gratis alcanzado ({wallet.free_readings_limit})'
            )
        wallet.free_readings_used += 1
        db.session.flush()
        return wallet
