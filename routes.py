from flask import render_template, request, jsonify, flash
from app import app, db
from models import Translation
from openai_service import translate_to_leichte_sprache
import logging

@app.route('/')
def index():
    """Main page with translation interface"""
    return render_template('index.html')

@app.route('/translate', methods=['POST'])
def translate():
    """Handle translation requests"""
    try:
        data = request.get_json()
        original_text = data.get('text', '').strip()
        
        if not original_text:
            return jsonify({'error': 'Kein Text zum Übersetzen eingegeben.'}), 400
        
        if len(original_text) > 5000:
            return jsonify({'error': 'Text ist zu lang. Maximal 5000 Zeichen erlaubt.'}), 400
        
        # Translate using OpenAI
        translated_text = translate_to_leichte_sprache(original_text)
        
        # Save translation to database
        translation = Translation(
            original_text=original_text,
            translated_text=translated_text
        )
        db.session.add(translation)
        db.session.commit()
        
        return jsonify({
            'translated_text': translated_text,
            'success': True
        })
        
    except Exception as e:
        logging.error(f"Translation error: {str(e)}")
        return jsonify({
            'error': 'Ein Fehler ist bei der Übersetzung aufgetreten. Bitte versuchen Sie es erneut.',
            'success': False
        }), 500

@app.route('/history')
def history():
    """Get recent translations"""
    try:
        translations = Translation.query.order_by(Translation.created_at.desc()).limit(10).all()
        return jsonify([{
            'id': t.id,
            'original_text': t.original_text[:100] + '...' if len(t.original_text) > 100 else t.original_text,
            'translated_text': t.translated_text[:100] + '...' if len(t.translated_text) > 100 else t.translated_text,
            'created_at': t.created_at.isoformat()
        } for t in translations])
    except Exception as e:
        logging.error(f"History error: {str(e)}")
        return jsonify({'error': 'Fehler beim Laden der Historie.'}), 500
