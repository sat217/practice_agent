# Language Oral Practice Agent 🌍

An AI-powered web application that helps language learners practice speaking with an intelligent tutor. The agent adapts to different proficiency levels (Beginner, Intermediate, Advanced) and provides detailed feedback on speaking performance.

## Features

✨ **Key Features:**
- **Level-Based Learning**: Select from Beginner, Intermediate, or Advanced levels
- **Multiple Languages**: Practice Spanish, French, German, Chinese, Japanese, Italian, Portuguese
- **Speech Recognition**: Use your microphone to practice speaking (with fallback to text input)
- **Text-to-Speech**: Hear the agent's responses pronounced in the selected language
- **Smart AI Tutor**: OpenAI GPT-4 powered conversations adapted to your level
- **Detailed Assessment**: Get comprehensive feedback on:
  - Grammar accuracy
  - Vocabulary range
  - Pronunciation readiness
  - Fluency and naturalness
  - Conversation engagement
- **Improvement Recommendations**: Specific areas to focus on for better results
- **Report Download**: Download your assessment report as a text file

## Project Structure

```
LanguageOralAgent/
├── app.py                 # Flask backend with OpenAI integration
├── requirements.txt       # Python dependencies
├── .env                   # Environment variables (API keys)
├── static/
│   ├── style.css         # Frontend styling
│   └── script.js         # Frontend logic and interactivity
└── templates/
    └── index.html        # HTML structure
```

## Prerequisites

- Python 3.8 or higher
- OpenAI API key
- Modern web browser with microphone access (Chrome, Firefox, Edge, Safari)

## Installation

### 1. Clone or Download the Project
```bash
git clone <repository-url>
cd LanguageOralAgent
```

### 2. Create a Virtual Environment
```bash
# On Windows
python -m venv venv
venv\Scripts\activate

# On macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Set Up Environment Variables
Create a `.env` file in the root directory and add your OpenAI API key:
```
OPENAI_API_KEY=your_actual_api_key_here
```

Get your API key from: https://platform.openai.com/account/api-keys

### 5. Run the Application
```bash
python app.py
```

The application will start at `http://localhost:5000`

## Usage

1. **Select Your Level**:
   - 🌱 **Beginner**: Simple conversations, basic vocabulary
   - 📚 **Intermediate**: More complex topics, varied vocabulary
   - 🎯 **Advanced**: Nuanced discussions, idioms, complex structures

2. **Choose a Language**: Select from 7 available languages

3. **Start Practicing**:
   - Type your responses or use the microphone button 🎤
   - Listen to the agent's responses
   - Engage in natural conversation

4. **End the Session**:
   - Click "End Session" to get your assessment
   - Review your scores and recommendations
   - Download your report if desired

## How It Works

### Backend (Flask + OpenAI)
- Maintains conversation context for each session
- Uses GPT-4 with level-specific system prompts
- Generates detailed assessments using AI analysis
- Stores conversation history for evaluation

### Frontend (HTML + CSS + JavaScript)
- Web Speech API for speech recognition
- Speech Synthesis API for text-to-speech
- Real-time message display with smooth animations
- Responsive design for desktop and mobile devices

### Assessment System
The AI evaluates conversations across 5 key dimensions:
- **Grammar**: Correctness of sentence structure and tense usage
- **Vocabulary**: Range and appropriate use of words
- **Pronunciation**: Potential accuracy based on word choice and complexity
- **Fluency**: Natural flow and pacing of speech
- **Engagement**: Participation quality and conversation depth

## API Endpoints

### `POST /api/start-session`
Starts a new conversation session
- **Body**: `{ "level": "beginner|intermediate|advanced", "language": "Spanish|French|..." }`
- **Returns**: Session ID and initial greeting

### `POST /api/chat`
Sends a user message and gets agent response
- **Body**: `{ "session_id": "...", "message": "user text" }`
- **Returns**: Agent's response message

### `POST /api/end-session`
Ends session and generates assessment
- **Body**: `{ "session_id": "..." }`
- **Returns**: Detailed assessment with scores and feedback

## Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Speech Recognition | ✅ | ✅ | ⚠️ (iOS only) | ✅ |
| Text-to-Speech | ✅ | ✅ | ✅ | ✅ |
| Web Storage | ✅ | ✅ | ✅ | ✅ |

## Troubleshooting

### Microphone not working
- Ensure your browser has permission to access the microphone
- Check that your microphone is properly connected
- Try using text input as an alternative

### OpenAI API errors
- Verify your API key is correct
- Check your OpenAI account has sufficient credits
- Ensure the API key has permission to use GPT-4

### No speech output
- Check if volume is muted
- Verify text-to-speech is available in your browser
- Try a different browser

## Customization

### Change System Prompts
Edit the `SYSTEM_PROMPTS` dictionary in `app.py` to customize how the AI teaches at each level.

### Add More Languages
Add language codes to the `languageCodes` object in `script.js`:
```javascript
'Korean': 'ko-KR',
'Arabic': 'ar-SA',
// ... etc
```

Also update the language options in `templates/index.html`

### Adjust Assessment Criteria
Modify the `ASSESSMENT_PROMPT` in `app.py` to change what gets evaluated.

## Performance Tips

- The first request may take longer due to API initialization
- Keep conversations focused on your target language
- Review recommendations after each session
- Practice regularly for best results

## Limitations

- Requires internet connection for OpenAI API calls
- Limited by API rate limits and quota
- Speech recognition accuracy depends on microphone quality and accent
- Assessment is based on text analysis, not actual pronunciation

## Future Enhancements

- [ ] User accounts and progress tracking
- [ ] Conversation history and replay
- [ ] Custom topic selection
- [ ] Peer comparison and leaderboards
- [ ] Mobile app version
- [ ] Real-time pronunciation analysis
- [ ] Grammar explanation overlays
- [ ] Vocabulary building exercises

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or suggestions, please open an issue in the repository.

## Acknowledgments

- Powered by OpenAI's GPT-4
- Web Speech API for browser-based recognition and synthesis
- Flask framework for the backend

---

**Happy Learning! 🎉** Keep practicing and watch your language skills improve!
