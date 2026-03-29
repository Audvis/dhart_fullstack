from groq import Groq
from flask import current_app


class AIReadingService:

    @staticmethod
    def perform_reading(reading_type, user_input):
        """Realiza una lectura usando Groq API (Llama)."""
        api_key = current_app.config.get('GROQ_API_KEY', '')
        if not api_key:
            raise ValueError('GROQ_API_KEY no configurada')

        client = Groq(api_key=api_key)

        # Formatear input del usuario segun el tipo de lectura
        user_message = AIReadingService._format_user_input(reading_type.slug, user_input)

        response = client.chat.completions.create(
            model='llama-3.3-70b-versatile',
            max_tokens=2048,
            messages=[
                {'role': 'system', 'content': reading_type.system_prompt},
                {'role': 'user', 'content': user_message},
            ],
        )

        return response.choices[0].message.content

    @staticmethod
    def _format_user_input(slug, user_input):
        """Formatea el input del usuario para el prompt."""
        if slug == 'tarot_3card':
            question = user_input.get('question', '')
            return f'Mi pregunta para la lectura de tarot es: {question}'

        elif slug == 'astral_chart':
            birth_date = user_input.get('birth_date', '')
            birth_time = user_input.get('birth_time', '')
            birth_place = user_input.get('birth_place', '')
            return (
                f'Datos de nacimiento:\n'
                f'- Fecha: {birth_date}\n'
                f'- Hora: {birth_time}\n'
                f'- Lugar: {birth_place}'
            )

        elif slug == 'runes':
            question = user_input.get('question', '')
            return f'Mi consulta para la lectura de runas es: {question}'

        else:
            # Formato generico
            question = user_input.get('question', '')
            return question or str(user_input)
