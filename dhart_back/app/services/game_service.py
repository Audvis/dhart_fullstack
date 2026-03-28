from datetime import datetime, timezone


class GameValidationError(Exception):
    pass


class GameService:

    @staticmethod
    def validate_game_result(game, session, submitted_data):
        """Validacion anti-cheat server-side."""
        now = datetime.now(timezone.utc)
        started = session.started_at
        if started.tzinfo is None:
            started = started.replace(tzinfo=timezone.utc)
        elapsed = (now - started).total_seconds()

        config = game.config or {}
        min_time = config.get('min_time_seconds', 5)
        max_score = config.get('max_possible_score', 10000)

        if elapsed < min_time:
            raise GameValidationError(
                f'Tiempo demasiado corto: {elapsed:.0f}s (minimo {min_time}s)'
            )

        score = submitted_data.get('score', 0)
        if score > max_score:
            raise GameValidationError(
                f'Score invalido: {score} (maximo {max_score})'
            )

        if score < 0:
            raise GameValidationError('Score no puede ser negativo')

    @staticmethod
    def calculate_rewards(game, result, score):
        """Calcula puntos y creditos segun resultado."""
        if result != 'win':
            return 0, 0

        config = game.config or {}
        points = game.points_reward
        credits = game.credits_reward

        # Bonus por score alto (si el juego lo define)
        score_threshold = config.get('bonus_score_threshold')
        bonus_multiplier = config.get('bonus_multiplier', 1.5)
        if score_threshold and score >= score_threshold:
            points = int(points * bonus_multiplier)
            credits = int(credits * bonus_multiplier)

        return points, credits
