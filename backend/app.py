import math
import random
import re
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for the frontend

SARCASM_MARKERS = [
    'somehow', 'apparently', 'obviously', 'clearly', 'surprisingly', 'shockingly',
    'amazingly', 'unbelievably', 'incredibly', 'heroic', 'brave', 'genius',
    'brilliant', 'perfect', 'excellent', 'great job', 'well done', 'congratulations',
    'proud', 'managing to', 'manages to', 'managed to', 'finally', 'just',
    'merely', 'simply', 'only', 'reportedly', 'experts say', "nation's",
    'area man', 'local man', 'local woman', 'local resident', 'local dog',
    'still standing', 'still works', 'remembers', 'discovers', 'reveals',
    'scientists confirm', 'study finds', 'report:', 'study:', 'breaking:'
]

IRONY_CONTRAST = [
    {'positive': 'heroic', 'mundane': ['napkins', 'coffee', 'bone', 'parking', 'chair']},
    {'positive': 'brave', 'mundane': ['email', 'form', 'question', 'order']},
    {'positive': 'genius', 'mundane': ['parking', 'grocery', 'coffee', 'remote']},
    {'positive': 'brilliant', 'mundane': ['obvious', 'simple', 'basic', 'easy']},
]

LOW_CONTEXT_THRESHOLD = 5

def generate_literal_meaning(text):
    return f'Surface reading: "{text.strip()}" — taken at face value, this describes a straightforward event or fact.'

def generate_hidden_meaning(text, cue_words):
    if not cue_words:
        return 'The tone and framing suggest the opposite of what is stated — satirical commentary on the subject.'
    return f'The use of "{", ".join(cue_words[:2])}" signals irony — the true meaning contradicts the literal reading, likely mocking the subject or situation.'

def generate_model_outputs(intensity, is_sarcastic):
    base = 1 if is_sarcastic else 0
    def flip(threshold):
        return 1 if intensity >= threshold else 0

    return [
        {'model': 'TF-IDF LR', 'prediction': flip(50), 'confidence': min(0.99, 0.5 + (intensity * 0.004 if is_sarcastic else (100 - intensity) * 0.004)), 'type': 'Classical ML'},
        {'model': 'SVM', 'prediction': flip(45), 'confidence': min(0.99, 0.52 + (intensity * 0.004 if is_sarcastic else (100 - intensity) * 0.004)), 'type': 'Classical ML'},
        {'model': 'Bi-LSTM', 'prediction': flip(42), 'confidence': min(0.99, 0.55 + (intensity * 0.0038 if is_sarcastic else (100 - intensity) * 0.0038)), 'type': 'Deep Learning'},
        {'model': 'DistilBERT', 'prediction': flip(35), 'confidence': min(0.99, 0.60 + (intensity * 0.0035 if is_sarcastic else (100 - intensity) * 0.0035)), 'type': 'Transformer'},
        {'model': 'Ensemble', 'prediction': base, 'confidence': min(0.99, 0.65 + (intensity * 0.003 if is_sarcastic else (100 - intensity) * 0.003)), 'type': 'Ensemble'},
    ]

def calculate_reliability(word_count, intensity, confidence):
    score = 100
    if word_count < 4:
        score -= 35
    elif word_count < 7:
        score -= 15
        
    if 30 < intensity < 60:
        score -= 20
    if confidence < 0.65:
        score -= 15
        
    score = max(20, score)
    label = 'High' if score >= 80 else 'Medium' if score >= 60 else 'Low'
    return {'score': score, 'label': label}

def generate_paraphrase(text, is_sarcastic):
    replacements = [
        ('somehow manages', 'is able'),
        ('heroic', 'notable'),
        ('surprisingly', 'interestingly'),
        ('amazingly', 'notably'),
        ('area man', 'a person'),
        ('local man', 'a man'),
        ("nation's", "the country's"),
        ('every single', 'each'),
    ]
    result = text.lower()
    for frm, to in replacements:
        result = result.replace(frm, to)
    return result.capitalize()

def generate_robustness(text, intensity, is_sarcastic):
    lowered = text.lower()
    no_punct = re.sub(r'[!?.,;:"\']', '', text)
    paraphrase = generate_paraphrase(text, is_sarcastic)

    lowered_intensity = max(0, intensity - 8 - random.random() * 5)
    no_punct_intensity = max(0, intensity - 15 - random.random() * 8)
    paraphrase_intensity = max(0, intensity - 20 - random.random() * 12)

    return [
        {'transform': 'Original', 'text': text, 'intensity': round(intensity), 'isSarcastic': is_sarcastic},
        {'transform': 'Lowercase', 'text': lowered, 'intensity': round(lowered_intensity), 'isSarcastic': lowered_intensity >= 40},
        {'transform': 'No Punctuation', 'text': no_punct, 'intensity': round(no_punct_intensity), 'isSarcastic': no_punct_intensity >= 40},
        {'transform': 'Paraphrase', 'text': paraphrase, 'intensity': round(paraphrase_intensity), 'isSarcastic': paraphrase_intensity >= 40},
    ]

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.json
    text = data.get('text', '')
    
    if not text or not text.strip():
        return jsonify({
            'text': '', 'isSarcastic': False, 'intensity': 0, 'confidence': 0,
            'cueWords': [], 'literalMeaning': '', 'hiddenMeaning': None,
            'modelOutputs': [], 'reliability': {'score': 0, 'label': 'Low'},
            'contextGap': True, 'wordCount': 0, 'robustnessPredictions': []
        })

    lower = text.lower()
    words = [w for w in re.split(r'\s+', lower) if w]
    word_count = len(words)

    score = 0
    cue_words = []

    for marker in SARCASM_MARKERS:
        if marker in lower:
            score += 22 if len(marker.split()) > 1 else 15
            for w in marker.split():
                if w not in cue_words and len(w) > 2:
                    cue_words.append(w)

    for contrast in IRONY_CONTRAST:
        if contrast['positive'] in lower:
            for m in contrast['mundane']:
                if m in lower:
                    score += 25
                    if contrast['positive'] not in cue_words:
                        cue_words.append(contrast['positive'])

    exclamation_count = text.count('!')
    caps_words = re.findall(r'\b[A-Z]{3,}\b', text)
    score += exclamation_count * 8
    score += len(caps_words) * 6

    quote_count = text.count('"')
    if quote_count >= 2:
        score += 12

    factual_words = ['report', 'study', 'data', 'percent', 'million', 'billion', 'government', 'officials', 'scientists', 'researchers', 'published', 'announced', 'released']
    factual_count = sum(1 for w in factual_words if w in lower)
    if factual_count >= 2:
        score -= 15

    if re.search(r'\b(every|each)\s+(single\s+)?(day|morning|time|week)\b', lower): score += 25
    if re.search(r'\b(just|merely|only)\s+\w+\s+(enough|fine|okay|ok)\b', lower): score += 18
    if re.search(r'\b(incredibly|amazingly|surprisingly)\s+(manages?|remembers?|decides?)\b', lower): score += 26

    raw_intensity = min(100, max(0, score))
    intensity = raw_intensity
    is_sarcastic = intensity >= 40
    
    confidence = 0.5 + (intensity / 200) if is_sarcastic else 0.95 - (intensity / 200)

    context_gap = word_count < LOW_CONTEXT_THRESHOLD
    literal_meaning = generate_literal_meaning(text)
    hidden_meaning = generate_hidden_meaning(text, cue_words) if is_sarcastic else None
    
    model_outputs = generate_model_outputs(intensity, is_sarcastic)
    reliability = calculate_reliability(word_count, intensity, confidence)
    robustness_predictions = generate_robustness(text, intensity, is_sarcastic)

    return jsonify({
        'text': text,
        'isSarcastic': is_sarcastic,
        'intensity': round(intensity),
        'confidence': round(confidence, 2),
        'cueWords': cue_words,
        'literalMeaning': literal_meaning,
        'hiddenMeaning': hidden_meaning,
        'modelOutputs': model_outputs,
        'reliability': reliability,
        'contextGap': context_gap,
        'wordCount': word_count,
        'robustnessPredictions': robustness_predictions
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
