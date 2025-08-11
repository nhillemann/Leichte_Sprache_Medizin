import os
import logging
from openai import OpenAI

# the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
# do not change this unless explicitly requested by the user
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
openai_client = OpenAI(api_key=OPENAI_API_KEY)

def translate_to_leichte_sprache(text):
    """
    Translate German medical text to Leichte Sprache using OpenAI API
    """
    try:
        # Detailed prompt for Leichte Sprache conversion following all rules
        prompt = f"""
Du bist ein Experte für Leichte Sprache. Übersetze den folgenden deutschen medizinischen Text in Leichte Sprache.

WICHTIGE REGELN FÜR LEICHTE SPRACHE:
1. Verwende nur Aktiv-Formen, keine Passiv-Formen
2. Verwende nur alltägliche Wörter
3. Vermeide Fremd-Wörter und Fach-Wörter. Wenn nötig, erkläre sie kurz
4. Vermeide Bilder in der Sprache und Rede-Wendungen
5. Vermeide Abkürzungen. Schreibe sie vollständig aus
6. Teile zusammen-gesetzte Wörter mit Bindestrich (z.B. "Kranken-Haus", "Trink-Wasser")
7. Füge Beispiele hinzu um den Text zu erklären
8. Beginne jeden neuen Satz in einer neuen Zeile
9. Halte Sätze kurz (maximal 10 Wörter)
10. Strukturiere den Text in logische Absätze
11. Verwende Überschriften und Unter-Überschriften
12. Verwende Aufzählungs-Zeichen für Listen
13. Schreibe auf Deutsch CEFR Niveau A1-A2

ORIGINALTEXT:
{text}

Übersetze diesen Text jetzt in Leichte Sprache. Achte besonders darauf, dass medizinische Begriffe erklärt werden und der Text für Menschen mit Lern-Schwierigkeiten verständlich ist.
"""

        response = openai_client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": "Du bist ein Experte für Leichte Sprache und hilfst dabei, komplexe deutsche Texte in einfache, verständliche Sprache zu übersetzen. Du folgst strikt allen Regeln der Leichten Sprache."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            max_tokens=2000,
            temperature=0.3
        )
        
        content = response.choices[0].message.content
        return content.strip() if content else ""
        
    except Exception as e:
        logging.error(f"OpenAI API error: {str(e)}")
        error_msg = str(e)
        
        # Provide user-friendly error messages
        if "429" in error_msg or "quota" in error_msg.lower():
            raise Exception("Das OpenAI API-Kontingent ist aufgebraucht. Bitte überprüfen Sie Ihren OpenAI-Plan und die Abrechnung.")
        elif "401" in error_msg or "unauthorized" in error_msg.lower():
            raise Exception("Der OpenAI API-Schlüssel ist ungültig. Bitte überprüfen Sie die Konfiguration.")
        elif "timeout" in error_msg.lower():
            raise Exception("Die Anfrage ist abgelaufen. Bitte versuchen Sie es erneut.")
        else:
            raise Exception(f"Übersetzung fehlgeschlagen: Ein unerwarteter Fehler ist aufgetreten.")
