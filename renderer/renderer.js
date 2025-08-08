const { ipcRenderer } = require('electron');

const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const minimizeBtn = document.getElementById('minimize-btn');
const closeBtn = document.getElementById('close-btn');
const magicParticles = document.getElementById('magic-particles');

let chatHistory = [];
const API_URL = 'http://localhost:3001/api';

// Window controls
minimizeBtn.addEventListener('click', () => {
    ipcRenderer.send('minimize-genie');
});

closeBtn.addEventListener('click', () => {
    ipcRenderer.send('hide-genie');
});

// Create magic particles effect
function createParticle() {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 2 + 's';
    particle.style.animationDuration = (2 + Math.random() * 2) + 's';
    magicParticles.appendChild(particle);
    
    setTimeout(() => {
        particle.remove();
    }, 4000);
}

// Create particles periodically
setInterval(createParticle, 300);

// Send message function
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;
    
    // Add user message to chat
    addMessage(message, 'user');
    userInput.value = '';
    
    // Show typing indicator
    const typingId = showTypingIndicator();
    
    // Add magic effect when sending
    for (let i = 0; i < 5; i++) {
        setTimeout(createParticle, i * 50);
    }
    
    try {
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                history: chatHistory.slice(-10) // Keep last 10 messages for context
            })
        });
        
        const data = await response.json();
        
        // Remove typing indicator
        removeTypingIndicator(typingId);
        
        if (data.success) {
            // Add genie response
            addMessage(data.response, 'genie');
            
            // Update chat history
            chatHistory.push(
                { role: 'user', content: message },
                { role: 'assistant', content: data.response }
            );
            
            // Animate genie when responding
            animateGenie();
        } else {
            addMessage("✨ Oops! My magic seems to be having issues. Please try again!", 'genie');
        }
    } catch (error) {
        console.error('Error:', error);
        removeTypingIndicator(typingId);
        addMessage("✨ I'm having trouble connecting to my magical realm. Is the server running?", 'genie');
    }
}

// Add message to chat
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = text;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    const id = 'typing-' + Date.now();
    typingDiv.id = id;
    typingDiv.className = 'message genie-message';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = `
        <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    
    typingDiv.appendChild(contentDiv);
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return id;
}

// Remove typing indicator
function removeTypingIndicator(id) {
    const element = document.getElementById(id);
    if (element) {
        element.remove();
    }
}

// Animate genie
function animateGenie() {
    const genieBody = document.querySelector('.genie-body');
    genieBody.style.animation = 'none';
    setTimeout(() => {
        genieBody.style.animation = 'wiggle 4s ease-in-out infinite, bounce 0.5s ease-out';
    }, 10);
    
    // Add extra glow effect
    const lampGlow = document.querySelector('.lamp-glow');
    lampGlow.style.animation = 'none';
    setTimeout(() => {
        lampGlow.style.animation = 'pulse 2s ease-in-out infinite, flash 0.3s ease-out';
    }, 10);
}

// Add bounce animation
const style = document.createElement('style');
style.textContent = `
    @keyframes bounce {
        0%, 100% { transform: translateY(0) rotate(-3deg); }
        50% { transform: translateY(-20px) rotate(3deg); }
    }
    @keyframes flash {
        0%, 100% { opacity: 0.6; }
        50% { opacity: 1; }
    }
`;
document.head.appendChild(style);

// Event listeners
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Focus input on load
window.addEventListener('load', () => {
    userInput.focus();
    
    // Test server connection
    fetch(`${API_URL}/health`)
        .then(response => response.json())
        .then(data => {
            console.log('Server status:', data.status);
        })
        .catch(error => {
            console.error('Server not running:', error);
            addMessage("✨ Please make sure the server is running (npm run server)!", 'genie');
        });
});