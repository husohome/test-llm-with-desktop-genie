// Wait for DOM to be ready before initializing
function initializeApp() {
    console.log('[DEBUG] Initializing Desktop Genie renderer...');
    
    // Check if we're in Electron
    let ipcRenderer = null;
    if (typeof require !== 'undefined') {
        try {
            ipcRenderer = require('electron').ipcRenderer;
            console.log('[DEBUG] Running in Electron context');
        } catch (e) {
            console.log('[DEBUG] Running in browser context');
        }
    }

    // Get DOM elements
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const minimizeBtn = document.getElementById('minimize-btn');
    const closeBtn = document.getElementById('close-btn');
    const settingsBtn = document.getElementById('settings-btn');
    const magicParticles = document.getElementById('magic-particles');

    let chatHistory = [];
    let currentProvider = 'anthropic';

    // Load configuration module
    const config = window.GenieConfig || {};
    // Use dynamic API URL
    const getAPIUrl = () => config.getAPIUrl ? config.getAPIUrl() : 'http://localhost:8000/api';

    console.log('[DEBUG] API URL:', getAPIUrl());

    // Window controls (only in Electron)
    if (ipcRenderer) {
        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', () => {
                ipcRenderer.send('minimize-genie');
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                ipcRenderer.send('hide-genie');
            });
        }
    }

    // Settings button - Using UI state manager
    if (settingsBtn) {
        console.log('[DEBUG] Attaching settings button listener...');
        settingsBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('[DEBUG] Settings button clicked');
            
            // Use UI state manager if available
            if (window.UIState) {
                window.UIState.toggleSettingsPanel();
            } else {
                // Fallback for when UI state manager isn't loaded yet
                const settingsPanel = document.getElementById('settings-panel');
                if (settingsPanel) {
                    settingsPanel.classList.toggle('open');
                    console.log('[DEBUG] Settings panel toggled (fallback), open:', settingsPanel.classList.contains('open'));
                } else {
                    console.error('[ERROR] Settings panel not found');
                }
            }
        });
        console.log('[INFO] Settings button listener attached successfully');
    } else {
        console.error('[ERROR] Settings button not found in DOM');
    }

    // Create magic particles effect
    function createParticle() {
        if (!magicParticles) return;
        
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
    if (magicParticles) {
        setInterval(createParticle, 300);
    }

    // Send message function
    async function sendMessage() {
        const message = userInput ? userInput.value.trim() : '';
        if (!message) return;

        console.log('[DEBUG] Sending message:', message);

        // Add user message to chat
        addMessage(message, 'user');
        if (userInput) userInput.value = '';

        // Show thinking animation
        showThinking();

        try {
            const response = await fetch(`${getAPIUrl()}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message,
                    history: chatHistory,
                    provider: currentProvider
                })
            });

            hideThinking();

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                
                // Provide specific error messages
                let errorMessage = 'Failed to get response';
                if (response.status === 404) {
                    errorMessage = 'Server not found. Please make sure the server is running (npm run dev).';
                } else if (response.status === 500) {
                    if (errorData.details && errorData.details.includes('API key')) {
                        errorMessage = `API key not configured for ${currentProvider}. Please configure in settings.`;
                    } else {
                        errorMessage = errorData.error || 'Server error occurred';
                    }
                } else {
                    errorMessage = errorData.error || `Error: ${response.statusText}`;
                }
                
                throw new Error(errorMessage);
            }

            const data = await response.json();
            
            // Add assistant message
            addMessage(data.response, 'assistant');
            
            // Update history
            chatHistory = data.history || [];
            
        } catch (error) {
            hideThinking();
            console.error('[ERROR] Chat error:', error);
            
            // Show user-friendly error message
            let errorMessage = error.message;
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                errorMessage = 'Connection error: Cannot reach the server. Please ensure:\n1. The server is running (npm run dev)\n2. The server is on port 8000\n3. No firewall is blocking the connection';
            }
            
            addMessage(`Error: ${errorMessage}`, 'error');
        }
    }

    // Add message to chat
    function addMessage(content, type) {
        if (!chatMessages) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        if (type === 'user') {
            messageDiv.innerHTML = `<span class="user-icon">🧑</span> ${content}`;
        } else if (type === 'assistant') {
            messageDiv.innerHTML = `<span class="genie-icon">🧞</span> ${content}`;
        } else if (type === 'error') {
            messageDiv.innerHTML = `<span class="error-icon">⚠️</span> ${content}`;
            messageDiv.style.color = '#ff6b6b';
        }
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Show thinking animation
    function showThinking() {
        if (!chatMessages) return;
        
        const thinkingDiv = document.createElement('div');
        thinkingDiv.className = 'message assistant thinking';
        thinkingDiv.id = 'thinking-message';
        thinkingDiv.innerHTML = '<span class="genie-icon">🧞</span> <span class="thinking-dots">Thinking<span>.</span><span>.</span><span>.</span></span>';
        chatMessages.appendChild(thinkingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Hide thinking animation
    function hideThinking() {
        const thinkingMessage = document.getElementById('thinking-message');
        if (thinkingMessage) {
            thinkingMessage.remove();
        }
    }

    // Send button click
    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }

    // Enter key to send
    if (userInput) {
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }

    // Make window draggable (Electron only)
    if (ipcRenderer) {
        const genieContainer = document.querySelector('.genie-container');
        if (genieContainer) {
            let isDragging = false;
            let currentX;
            let currentY;
            let initialX;
            let initialY;

            genieContainer.addEventListener('mousedown', (e) => {
                if (e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) {
                    return;
                }
                
                isDragging = true;
                initialX = e.clientX;
                initialY = e.clientY;
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                
                ipcRenderer.send('move-genie', { x: currentX, y: currentY });
            });

            document.addEventListener('mouseup', () => {
                isDragging = false;
            });
        }
    }

    console.log('[INFO] Desktop Genie renderer initialized successfully');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM is already ready
    initializeApp();
}

// Also initialize when window loads (backup)
window.addEventListener('load', () => {
    if (!window.genieInitialized) {
        window.genieInitialized = true;
        console.log('[DEBUG] Window load event - checking initialization');
        // Check if settings button has listener
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn && !settingsBtn.hasAttribute('data-listener-attached')) {
            console.log('[DEBUG] Re-initializing from window load');
            initializeApp();
        }
    }
});