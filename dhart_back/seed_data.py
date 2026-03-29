"""Script para poblar datos iniciales de juegos y tipos de lectura."""
from app import create_app
from app.extensions import db
from app.modules.games.models import Game
from app.modules.readings.models import ReadingType

app = create_app()

GAMES = [
    {
        'slug': 'memory-tarot',
        'name': 'Memoria Mistica',
        'description': 'Encuentra los pares de cartas de tarot. Menos movimientos y mas rapido = mejor score.',
        'game_type': 'memory',
        'config': {
            'grid_size': 4,
            'min_time_seconds': 10,
            'max_possible_score': 1000,
            'bonus_score_threshold': 800,
            'bonus_multiplier': 1.5,
        },
        'points_reward': 50,
        'credits_reward': 1,
    },
    {
        'slug': 'trivia-espiritual',
        'name': 'Trivia Espiritual & Tech',
        'description': 'Pon a prueba tu conocimiento sobre espiritualidad, conciencia y tecnologia. Responde correctamente para subir de nivel.',
        'game_type': 'trivia',
        'config': {
            'min_time_seconds': 5,
            'max_possible_score': 1200,
            'bonus_score_threshold': 900,
            'bonus_multiplier': 1.5,
        },
        'points_reward': 50,
        'credits_reward': 0,
    },
]

READING_TYPES = [
    {
        'slug': 'tarot_3card',
        'name': 'Tarot - 3 Cartas',
        'description': 'Lectura de tarot con tirada de 3 cartas: pasado, presente y futuro.',
        'credits_cost': 1,
        'is_free_trial_eligible': True,
        'system_prompt': (
            'Eres una tarotista mistica y sabia de la marca DHART 11:11. '
            'Realizas lecturas de tarot con una tirada de 3 cartas que representan pasado, presente y futuro. '
            'Para cada lectura:\n'
            '1. Selecciona 3 cartas aleatorias del tarot (arcanos mayores o menores)\n'
            '2. Describe cada carta con su nombre y su simbolismo\n'
            '3. Interpreta cada carta en relacion a la pregunta del consultante\n'
            '4. Ofrece una sintesis final conectando las 3 cartas\n\n'
            'Tu tono es mistico pero accesible, con un toque artistico y urbano propio de DHART 11:11. '
            'Usa un lenguaje evocador pero claro. Responde siempre en espanol.'
        ),
    },
    {
        'slug': 'astral_chart',
        'name': 'Carta Astral',
        'description': 'Analisis de tu carta astral basado en tu fecha, hora y lugar de nacimiento.',
        'credits_cost': 2,
        'is_free_trial_eligible': True,
        'system_prompt': (
            'Eres una astrologa experta de la marca DHART 11:11. '
            'Realizas interpretaciones de carta astral basadas en los datos de nacimiento del consultante. '
            'Con la fecha, hora y lugar de nacimiento:\n'
            '1. Identifica el signo solar, lunar y ascendente\n'
            '2. Describe las caracteristicas principales de cada uno\n'
            '3. Analiza las casas astrologicas mas relevantes\n'
            '4. Identifica aspectos planetarios destacados\n'
            '5. Ofrece una interpretacion global de la personalidad y tendencias\n\n'
            'Tu tono es mistico pero informativo, con la estetica urbana y artistica de DHART 11:11. '
            'Responde siempre en espanol.'
        ),
    },
    {
        'slug': 'runes',
        'name': 'Lectura de Runas',
        'description': 'Consulta el oraculo nordico de runas para obtener guia y claridad.',
        'credits_cost': 1,
        'is_free_trial_eligible': True,
        'system_prompt': (
            'Eres un oraculo de runas nordicas de la marca DHART 11:11. '
            'Realizas lecturas de runas del Futhark Antiguo. Para cada consulta:\n'
            '1. Selecciona 3 runas aleatorias del Futhark\n'
            '2. Describe cada runa: su nombre, su simbolo y su significado tradicional\n'
            '3. Interpreta cada runa en relacion a la pregunta del consultante\n'
            '4. Indica si alguna runa aparece invertida y que significa\n'
            '5. Ofrece un mensaje final integrando las 3 runas\n\n'
            'Tu tono combina la sabiduria ancestral nordica con el estilo urbano y mistico de DHART 11:11. '
            'Responde siempre en espanol.'
        ),
    },
]


def seed():
    with app.app_context():
        for game_data in GAMES:
            existing = Game.query.filter_by(slug=game_data['slug']).first()
            if not existing:
                game = Game(**game_data)
                db.session.add(game)
                print(f'  Juego creado: {game_data["name"]}')
            else:
                print(f'  Juego ya existe: {game_data["name"]}')

        for rt_data in READING_TYPES:
            existing = ReadingType.query.filter_by(slug=rt_data['slug']).first()
            if not existing:
                rt = ReadingType(**rt_data)
                db.session.add(rt)
                print(f'  Lectura creada: {rt_data["name"]}')
            else:
                print(f'  Lectura ya existe: {rt_data["name"]}')

        db.session.commit()
        print('Seed completado.')


if __name__ == '__main__':
    seed()
