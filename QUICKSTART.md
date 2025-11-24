# Quick Start Guide

## Step 1: Get OpenAI API Key
1. Go to https://platform.openai.com/account/api-keys
2. Sign up or log in to your OpenAI account
3. Create a new API key
4. Copy the key (you won't see it again!)

## Step 2: Setup Python Environment
```powershell
# Open PowerShell in the project directory
cd C:\Users\HP\OneDrive\Desktop\LanguageOralAgent

# Create virtual environment
python -m venv venv

# Activate it
venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

## Step 3: Configure API Key
1. Open `.env` file in the project root
2. Replace `your_openai_api_key_here` with your actual API key:
   ```
   OPENAI_API_KEY=sk-...your-key-here...
   ```
3. Save the file

## Step 4: Run the Application
```powershell
# Make sure you're in the project directory with venv activated
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
```

## Step 5: Access the Application
Open your browser and go to: **http://localhost:5000**

## Features Walkthrough

### 1. Level Selection Screen
- Choose: Beginner 🌱, Intermediate 📚, or Advanced 🎯
- Select your target language
- Click "Start Practice Session"

### 2. Conversation Screen
- **Type**: Type your response and press Enter or click Send
- **Speak**: Click the microphone 🎤 button and speak naturally
- The AI responds with appropriate complexity for your level
- Listen to the response (audio plays automatically)

### 3. Assessment Screen
After clicking "End Session":
- See your scores on 5 dimensions
- View your strengths and areas to improve
- Read personalized recommendations
- Download your assessment report

## Keyboard Shortcuts
- **Enter** in text box: Send message
- **Microphone button**: Toggle speech recognition

## Tips for Best Results

### For Learners
1. **Beginners**: Use simple sentences, don't worry about perfection
2. **Intermediate**: Try to use varied sentence structures
3. **Advanced**: Discuss complex topics, use idioms

### For Better Assessment
- Speak naturally and authentically
- Use complete sentences when possible
- Ask questions and interact with the agent
- Practice for at least 5-10 exchanges

## Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'flask'"
**Solution**: Make sure venv is activated and requirements are installed
```powershell
pip install -r requirements.txt
```

### Issue: "Invalid API key"
**Solution**: 
- Check your key is correct in .env
- Make sure there are no extra spaces or quotes
- Regenerate key from OpenAI if needed

### Issue: Microphone not working
**Solution**:
- Check browser permissions (Settings > Privacy)
- Grant microphone access to localhost
- Try typing instead of speaking

### Issue: AI not responding
**Solution**:
- Check internet connection
- Verify API key is valid
- Check OpenAI API status
- Look at console for error messages (F12)

## Cost Considerations

- OpenAI charges per API call
- Typical conversation uses ~500-1000 tokens
- Assessment generation uses ~500-800 tokens
- GPT-4 costs more than GPT-3.5
- Monitor usage at https://platform.openai.com/account/billing/usage

## What's Next?

After running the application:
1. Try each level to understand differences
2. Practice different topics
3. Review feedback and implement suggestions
4. Track improvement over multiple sessions

## Files Explained

| File | Purpose |
|------|---------|
| `app.py` | Main Flask server, handles API requests |
| `requirements.txt` | List of Python packages needed |
| `.env` | Store sensitive API keys (not in git) |
| `templates/index.html` | Web page structure |
| `static/style.css` | Visual styling |
| `static/script.js` | Interactive features and logic |

## Need Help?

1. Check the README.md for detailed documentation
2. Review the comments in code files
3. Check browser console (F12) for error messages
4. Verify OpenAI API status online

---

**You're all set! Start learning today! 🚀**
