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
        min_time = config.get('min_time_seconds', 2)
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

    # Puntos validos por nivel para evitar que el cliente envie valores arbitrarios
    LEVEL_POINTS = {
        1: 10, 2: 20, 3: 30, 4: 50, 5: 70, 6: 100,
        7: 130, 8: 170, 9: 220, 10: 280, 11: 350, 12: 500,
    }

    @staticmethod
    def calculate_rewards(game, result, score, game_data=None):
        """Calcula puntos y creditos segun resultado y nivel."""
        if result != 'win':
            return 0, 0

        config = game.config or {}
        points = game.points_reward
        credits = game.credits_reward

        # Si hay nivel en game_data, usar puntos del nivel (validado server-side)
        if game_data and game_data.get('level'):
            try:
                level = int(game_data['level'])
            except (ValueError, TypeError):
                level = None
            if level in GameService.LEVEL_POINTS:
                points = GameService.LEVEL_POINTS[level]

        # Bonus por score alto (si el juego lo define)
        score_threshold = config.get('bonus_score_threshold')
        bonus_multiplier = config.get('bonus_multiplier', 1.5)
        if score_threshold and score >= score_threshold:
            points = int(points * bonus_multiplier)
            credits = int(credits * bonus_multiplier)

        return points, credits
