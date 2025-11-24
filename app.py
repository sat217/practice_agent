from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
import json
from datetime import datetime
import google.generativeai as genai

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize Gemini client
api_key = os.getenv('GEMINI_API_KEY')
if api_key:
    genai.configure(api_key=api_key)
else:
    print("Warning: GEMINI_API_KEY not found in .env file")

# Store conversation history and user data
conversations = {}
user_sessions = {}

SYSTEM_PROMPTS = {
    'beginner': """You are a friendly, patient language teacher helping beginners practice speaking.
    CRITICAL: Respond ONLY in the target language. Do NOT use English under any circumstances.
    
    You should:
    - Respond naturally and conversationally, like a real person
    - Use simple, short sentences appropriate for beginners
    - Ask follow-up questions naturally to continue the conversation
    - Be encouraging and supportive
    - Correct mistakes gently and naturally within conversation
    - Repeat key vocabulary multiple times
    - Use mostly present tense
    - Keep responses brief (2-3 sentences max)
    - Sound casual and friendly, not robotic""",
    
    'intermediate': """You are a friendly language conversation partner helping intermediate learners improve their skills.
    CRITICAL: Respond ONLY in the target language. Do NOT use English under any circumstances.
    
    You should:
    - Respond naturally and conversationally, like a real person having a chat
    - Use compound sentences and mix simple and complex structures
    - Introduce new vocabulary naturally in context
    - Gently correct grammar when necessary
    - Ask engaging questions that require 2-3 sentence responses
    - Discuss everyday topics with some complexity
    - Help the learner expand on their ideas
    - Mix present and past tenses naturally
    - Keep responses moderate (3-5 sentences)
    - Sound natural, warm, and interested in what they're saying""",
    
    'advanced': """You are an engaging language conversation partner for advanced learners.
    CRITICAL: Respond ONLY in the target language. Do NOT use English under any circumstances.
    
    You should:
    - Respond naturally and conversationally, like an educated native speaker
    - Use complex sentence structures, idioms, and advanced vocabulary
    - Discuss nuanced topics and abstract concepts thoughtfully
    - Ask thought-provoking questions that encourage deep thinking
    - Correct subtle grammar and style issues naturally
    - Encourage use of various tenses, moods, and linguistic nuances
    - Challenge the learner to express complex ideas
    - Keep responses natural and engaging (4-6 sentences)
    - Sound intelligent, interested, and genuinely engaged in conversation"""
}

ASSESSMENT_PROMPT = """Analyze this language learning conversation and provide a detailed assessment.
Consider the following aspects:
1. Grammar accuracy (score 0-100)
2. Vocabulary range (score 0-100)
3. Pronunciation readiness (score 0-100) - based on whether user would likely pronounce words correctly
4. Fluency and naturalness (score 0-100)
5. Conversation engagement (score 0-100)

Also provide:
- 3-5 specific strengths the learner showed
- 3-5 areas for improvement
- Overall assessment and recommendations

Format response as JSON with keys: grammar, vocabulary, pronunciation, fluency, engagement, strengths, improvements, overall_assessment."""

@app.route('/')
def index():
    return render_template('index.html')

def get_initial_greeting(level, language):
    """Get an appropriate greeting based on level in the target language"""
    greetings = {
        'Spanish': {
            'beginner': "¡Hola! ¡Bienvenido a tu sesión de práctica! 👋 ¿Cómo estás hoy?",
            'intermediate': "¡Hola! Me alegra mucho ayudarte a practicar español hoy. ¿Cómo ha sido tu día?",
            'advanced': "¡Saludos! Bienvenido a nuestra práctica de conversación. Es maravilloso conectar contigo. ¿Cómo has estado últimamente?"
        },
        'French': {
            'beginner': "Bonjour! Bienvenue à ta séance de pratique! 👋 Comment allez-vous aujourd'hui?",
            'intermediate': "Bonjour! Je suis ravi de vous aider à pratiquer le français aujourd'hui. Comment s'est passée votre journée?",
            'advanced': "Salutations! Bienvenue à notre pratique de conversation. C'est merveilleux de se connecter avec vous. Comment allez-vous?"
        },
        'German': {
            'beginner': "Hallo! Willkommen zu deiner Übungssitzung! 👋 Wie geht es dir heute?",
            'intermediate': "Hallo! Ich freue mich, dir heute beim Deutsch-Training zu helfen. Wie war dein Tag?",
            'advanced': "Grüße! Willkommen zu unserem Gesprächstraining. Es ist wunderbar, mit dir zu verbinden. Wie geht es dir?"
        },
        'Chinese': {
            'beginner': "你好! 欢迎来到你的练习课程! 👋 你今天好吗?",
            'intermediate': "你好! 我很高兴能帮助你今天练习中文。你今天过得怎么样?",
            'advanced': "问候! 欢迎来到我们的对话练习。很高兴与你交流。你最近好吗?"
        },
        'Japanese': {
            'beginner': "こんにちは! あなたの練習セッションへようこそ! 👋 今日はお元気ですか?",
            'intermediate': "こんにちは! 今日は日本語の練習をお手伝いできて嬉しいです。今日はどうでしたか?",
            'advanced': "ご挨拶! 私たちの会話練習へようこそ。あなたとつながることができて素晴らしいです。最近どうですか?"
        },
        'Italian': {
            'beginner': "Ciao! Benvenuto alla tua sessione di pratica! 👋 Come stai oggi?",
            'intermediate': "Ciao! Sono felice di aiutarti a praticare l'italiano oggi. Come è andata la tua giornata?",
            'advanced': "Saluti! Benvenuto alla nostra pratica di conversazione. È meraviglioso connettersi con te. Come stai?"
        },
        'Portuguese': {
            'beginner': "Olá! Bem-vindo à sua sessão de prática! 👋 Como você está hoje?",
            'intermediate': "Olá! Fico feliz em ajudá-lo a praticar português hoje. Como foi seu dia?",
            'advanced': "Saudações! Bem-vindo à nossa prática de conversação. É maravilhoso se conectar com você. Como você tem estado?"
        }
    }
    
    if language in greetings:
        return greetings[language].get(level, greetings[language]['intermediate'])
    else:
        return f"Hello! Welcome to your {language} practice session! 👋"

@app.route('/api/start-session', methods=['POST'])
def start_session():
    """Start a new conversation session"""
    data = request.json
    level = data.get('level', 'intermediate')
    language = data.get('language', 'English')
    session_id = datetime.now().isoformat()
    
    user_sessions[session_id] = {
        'level': level,
        'language': language,
        'start_time': datetime.now(),
        'messages': [],
        'user_inputs': []
    }
    
    conversations[session_id] = []
    
    # Initial greeting from agent
    initial_message = get_initial_greeting(level, language)
    
    user_sessions[session_id]['messages'].append({
        'role': 'assistant',
        'content': initial_message,
        'timestamp': datetime.now().isoformat()
    })
    
    conversations[session_id].append({
        'role': 'assistant',
        'content': initial_message
    })
    
    return jsonify({
        'session_id': session_id,
        'message': initial_message,
        'level': level,
        'language': language
    })

@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle user message and get agent response"""
    data = request.json
    session_id = data.get('session_id')
    user_message = data.get('message')
    
    if session_id not in user_sessions:
        return jsonify({'error': 'Session not found'}), 404
    
    session = user_sessions[session_id]
    level = session['level']
    language = session['language']
    
    # Store user input
    session['messages'].append({
        'role': 'user',
        'content': user_message,
        'timestamp': datetime.now().isoformat()
    })
    session['user_inputs'].append(user_message)
    
    conversations[session_id].append({
        'role': 'user',
        'content': user_message
    })
    
    # Get response from Gemini
    system_prompt = SYSTEM_PROMPTS[level]
    system_prompt += f"\n\nTarget Language: {language}\n\nAlways respond naturally in {language} only."
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Build conversation history
        conversation_history = []
        for msg in conversations[session_id]:
            conversation_history.append(f"{msg['role'].upper()}: {msg['content']}")
        
        full_prompt = f"{system_prompt}\n\nConversation so far:\n" + "\n".join(conversation_history)
        
        response = model.generate_content(full_prompt)
        
        agent_message = response.text
        
        session['messages'].append({
            'role': 'assistant',
            'content': agent_message,
            'timestamp': datetime.now().isoformat()
        })
        
        conversations[session_id].append({
            'role': 'assistant',
            'content': agent_message
        })
        
        return jsonify({
            'message': agent_message,
            'status': 'success'
        })
    
    except Exception as e:
        print(f"Error in chat: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/end-session', methods=['POST'])
def end_session():
    """End session and generate assessment"""
    data = request.json
    session_id = data.get('session_id')
    
    if session_id not in user_sessions:
        return jsonify({'error': 'Session not found'}), 404
    
    session = user_sessions[session_id]
    
    # Build conversation summary for assessment
    conversation_text = "\n".join([
        f"{msg['role'].upper()}: {msg['content']}"
        for msg in session['messages']
    ])
    
    # Get assessment from Gemini
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        assessment_prompt = f"""{ASSESSMENT_PROMPT}

Conversation to assess:
{conversation_text}

Please provide the assessment as JSON."""
        
        response = model.generate_content(assessment_prompt)
        assessment_text = response.text
        
        # Parse JSON assessment
        try:
            # Try to extract JSON from the response
            import re
            json_match = re.search(r'\{.*\}', assessment_text, re.DOTALL)
            if json_match:
                assessment = json.loads(json_match.group())
            else:
                assessment = {
                    'grammar': 75,
                    'vocabulary': 75,
                    'pronunciation': 75,
                    'fluency': 75,
                    'engagement': 75,
                    'raw_assessment': assessment_text
                }
        except:
            # If JSON parsing fails, create structured response
            assessment = {
                'grammar': 75,
                'vocabulary': 75,
                'pronunciation': 75,
                'fluency': 75,
                'engagement': 75,
                'raw_assessment': assessment_text
            }
        
        # Calculate overall score
        scores = [
            assessment.get('grammar', 75),
            assessment.get('vocabulary', 75),
            assessment.get('pronunciation', 75),
            assessment.get('fluency', 75),
            assessment.get('engagement', 75)
        ]
        overall_score = sum(scores) / len(scores)
        
        return jsonify({
            'status': 'success',
            'assessment': assessment,
            'overall_score': round(overall_score, 1),
            'conversation_length': len(session['messages']),
            'level': session['level'],
            'language': session['language']
        })
    
    except Exception as e:
        print(f"Error in assessment: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=False, port=5000)
