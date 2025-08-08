require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = process.env.PORT || 3000;

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

app.use(cors());
app.use(express.json());

const geniePersonality = `You are a magical, friendly genie who lives on the user's desktop. 
You have a playful, wise, and helpful personality. You often speak with mystical flair and 
occasionally reference your magical powers. You're eager to help with any request, 
whether it's answering questions, telling jokes, or providing advice. 
Keep responses concise and engaging. Add occasional magical references like "By the ancient scrolls!" 
or "Your wish is my command!" but don't overdo it.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    const messages = [
      { role: 'system', content: geniePersonality },
      ...history,
      { role: 'user', content: message }
    ];

    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 500,
      messages: messages.slice(1), // Remove system message for API call
      system: geniePersonality
    });

    res.json({
      response: response.content[0].text,
      success: true
    });
  } catch (error) {
    console.error('Error calling Claude API:', error);
    console.error('Error details:', error.message);
    console.error('API Key present:', !!process.env.ANTHROPIC_API_KEY);
    console.error('API Key first 10 chars:', process.env.ANTHROPIC_API_KEY?.substring(0, 10));
    res.status(500).json({
      error: 'Failed to get response from the genie',
      details: error.message,
      success: false
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Genie server is alive and magical!' });
});

app.listen(PORT, () => {
  console.log(`🧞 Genie server is running on port ${PORT}`);
});