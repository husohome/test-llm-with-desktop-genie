require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');

console.log('Testing Anthropic API...');
console.log('API Key present:', !!process.env.ANTHROPIC_API_KEY);
console.log('API Key (first 20 chars):', process.env.ANTHROPIC_API_KEY?.substring(0, 20) + '...');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function testAPI() {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 100,
      messages: [{ role: 'user', content: 'Say hello!' }],
      system: 'You are a helpful assistant.'
    });
    
    console.log('Success! Response:', response.content[0].text);
  } catch (error) {
    console.error('Error:', error);
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testAPI();