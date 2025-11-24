// Global state
let appState = {
    selectedLevel: null,
    selectedLanguage: 'Spanish',
    sessionId: null,
    isRecording: false,
    recognition: null
};

// Initialize Web Speech API
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    appState.recognition = new SpeechRecognition();
    appState.recognition.continuous = false;
    appState.recognition.interimResults = true;
    appState.recognition.maxAlternatives = 1;
    appState.recognition.onresult = handleSpeechResult;
    appState.recognition.onerror = handleSpeechError;
    appState.recognition.onend = () => {
        appState.isRecording = false;
        updateMicButton();
    };
}

// Level selection
document.querySelectorAll('.level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        appState.selectedLevel = btn.dataset.level;
        updateStartButton();
    });
});

// Language selection
document.getElementById('language').addEventListener('change', (e) => {
    appState.selectedLanguage = e.target.value;
    updateRecognitionLanguage();
});

// Start button
document.getElementById('startBtn').addEventListener('click', startSession);
document.getElementById('sendBtn').addEventListener('click', sendMessage);
document.getElementById('userInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});
document.getElementById('micBtn').addEventListener('click', toggleMicrophone);
document.getElementById('endSessionBtn').addEventListener('click', endSession);
document.getElementById('retryBtn').addEventListener('click', retrySession);
document.getElementById('downloadBtn').addEventListener('click', downloadReport);

function updateStartButton() {
    const startBtn = document.getElementById('startBtn');
    startBtn.disabled = !appState.selectedLevel;
}

async function startSession() {
    try {
        const response = await fetch('/api/start-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                level: appState.selectedLevel,
                language: appState.selectedLanguage
            })
        });

        const data = await response.json();
        appState.sessionId = data.session_id;

        // Switch screens
        document.getElementById('levelScreen').classList.remove('active');
        document.getElementById('conversationScreen').classList.add('active');

        // Update title
        document.getElementById('sessionTitle').textContent = 
            `${appState.selectedLanguage} - ${appState.selectedLevel.charAt(0).toUpperCase() + appState.selectedLevel.slice(1)} Level`;

        // Add initial agent message
        addMessage('assistant', data.message);
        
        // Speak the message if text-to-speech is available
        speakMessage(data.message);
    } catch (error) {
        console.error('Error starting session:', error);
        alert('Failed to start session');
    }
}

async function sendMessage() {
    const userInput = document.getElementById('userInput');
    const message = userInput.value.trim();

    if (!message) return;

    addMessage('user', message);
    userInput.value = '';

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                session_id: appState.sessionId,
                message: message
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('API Error:', errorData);
            addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
            return;
        }

        const data = await response.json();
        
        if (data.message) {
            addMessage('assistant', data.message);
            speakMessage(data.message);
        } else if (data.error) {
            console.error('Error from API:', data.error);
            addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
    }
}

function addMessage(role, content) {
    const chatBox = document.getElementById('chatBox');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    messageDiv.innerHTML = `<div class="message-content">${escapeHtml(content)}</div>`;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function speakMessage(text) {
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Set language based on selected language
        const languageCodes = {
            'Spanish': 'es-ES',
            'French': 'fr-FR',
            'German': 'de-DE',
            'Chinese': 'zh-CN',
            'Japanese': 'ja-JP',
            'Italian': 'it-IT',
            'Portuguese': 'pt-BR'
        };

        utterance.lang = languageCodes[appState.selectedLanguage] || 'en-US';
        window.speechSynthesis.speak(utterance);
    }
}

function updateRecognitionLanguage() {
    if (!appState.recognition) return;
    
    const languageCodes = {
        'Spanish': 'es-ES',
        'French': 'fr-FR',
        'German': 'de-DE',
        'Chinese': 'zh-CN',
        'Japanese': 'ja-JP',
        'Italian': 'it-IT',
        'Portuguese': 'pt-BR',
        'English': 'en-US'
    };
    
    appState.recognition.lang = languageCodes[appState.selectedLanguage] || 'en-US';
}

function toggleMicrophone() {
    if (!appState.recognition) {
        alert('Speech recognition not supported in your browser');
        return;
    }

    if (appState.isRecording) {
        appState.recognition.stop();
        appState.isRecording = false;
    } else {
        // Set the correct language before starting
        updateRecognitionLanguage();
        
        // Clear the input field and placeholder before starting
        document.getElementById('userInput').value = '';
        document.getElementById('userInput').placeholder = "Listening...";
        appState.isRecording = true;
        appState.recognition.start();
    }

    updateMicButton();
}

function updateMicButton() {
    const micBtn = document.getElementById('micBtn');
    const indicator = document.getElementById('recordingIndicator');

    if (appState.isRecording) {
        micBtn.classList.add('recording');
        indicator.classList.remove('hidden');
    } else {
        micBtn.classList.remove('recording');
        indicator.classList.add('hidden');
    }
}

function handleSpeechResult(event) {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
        } else {
            interimTranscript += transcript;
        }
    }

    // Update the input field with the final transcript only when we have it
    if (finalTranscript) {
        document.getElementById('userInput').value = finalTranscript.trim();
        document.getElementById('userInput').placeholder = "Type your response or click the microphone to speak...";
    } else if (interimTranscript) {
        // Show interim results in placeholder for feedback, but don't update the actual input value
        document.getElementById('userInput').placeholder = `Hearing: "${interimTranscript}"...`;
    }
}

function handleSpeechError(event) {
    console.error('Speech recognition error:', event.error);
    appState.isRecording = false;
    updateMicButton();

    const messages = {
        'no-speech': 'No speech detected. Please try again.',
        'audio-capture': 'No microphone found. Ensure it is connected.',
        'network': 'Network error. Check your connection.',
        'not-allowed': 'Microphone permission denied.'
    };

    alert(messages[event.error] || `Error: ${event.error}`);
}

async function endSession() {
    if (confirm('End this practice session? You will see your assessment.')) {
        try {
            const response = await fetch('/api/end-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: appState.sessionId
                })
            });

            const data = await response.json();
            displayAssessment(data);

            // Switch to assessment screen
            document.getElementById('conversationScreen').classList.remove('active');
            document.getElementById('assessmentScreen').classList.add('active');
        } catch (error) {
            console.error('Error ending session:', error);
            alert('Failed to generate assessment');
        }
    }
}

function displayAssessment(data) {
    const assessment = data.assessment;

    // Set overall score
    document.getElementById('overallScore').textContent = `${Math.round(data.overall_score)}%`;

    // Set individual scores with animation
    const scores = {
        grammar: assessment.grammar || 75,
        vocabulary: assessment.vocabulary || 75,
        pronunciation: assessment.pronunciation || 75,
        fluency: assessment.fluency || 75,
        engagement: assessment.engagement || 75
    };

    Object.entries(scores).forEach(([key, value]) => {
        const barId = key + 'Bar';
        const scoreId = key + 'Score';
        const bar = document.getElementById(barId);
        const scoreText = document.getElementById(scoreId);

        bar.style.width = value + '%';
        scoreText.textContent = `${value}/100`;
    });

    // Set strengths
    const strengthsList = document.getElementById('strengthsList');
    strengthsList.innerHTML = '';
    if (assessment.strengths && Array.isArray(assessment.strengths)) {
        assessment.strengths.forEach(strength => {
            const li = document.createElement('li');
            li.textContent = strength;
            strengthsList.appendChild(li);
        });
    } else if (typeof assessment.strengths === 'string') {
        const points = assessment.strengths.split('\n').filter(p => p.trim());
        points.forEach(point => {
            const li = document.createElement('li');
            li.textContent = point.replace(/^[-•]\s*/, '');
            strengthsList.appendChild(li);
        });
    }

    // Set improvements
    const improvementsList = document.getElementById('improvementsList');
    improvementsList.innerHTML = '';
    if (assessment.improvements && Array.isArray(assessment.improvements)) {
        assessment.improvements.forEach(improvement => {
            const li = document.createElement('li');
            li.textContent = improvement;
            improvementsList.appendChild(li);
        });
    } else if (typeof assessment.improvements === 'string') {
        const points = assessment.improvements.split('\n').filter(p => p.trim());
        points.forEach(point => {
            const li = document.createElement('li');
            li.textContent = point.replace(/^[-•]\s*/, '');
            improvementsList.appendChild(li);
        });
    }

    // Set overall assessment
    const overallText = assessment.overall_assessment || 
                        (assessment.raw_assessment ? assessment.raw_assessment.substring(0, 500) : 
                        'Great effort! Keep practicing regularly to improve your fluency and confidence.');
    document.getElementById('overallAssessment').textContent = overallText;
}

function retrySession() {
    // Reset state
    appState.selectedLevel = null;
    appState.sessionId = null;
    document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('selected'));

    // Reset chat box
    document.getElementById('chatBox').innerHTML = '';
    document.getElementById('userInput').value = '';

    // Switch screens
    document.getElementById('assessmentScreen').classList.remove('active');
    document.getElementById('levelScreen').classList.add('active');

    updateStartButton();
}

function downloadReport() {
    const assessmentContainer = document.querySelector('.assessment-container');
    const reportContent = assessmentContainer.innerText;

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(reportContent));
    element.setAttribute('download', `language_assessment_${new Date().toISOString().split('T')[0]}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Initialize
updateStartButton();
