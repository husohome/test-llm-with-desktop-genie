# Desktop Genie - Universal LLM Interface

A versatile desktop application that provides a seamless interface for interacting with any Large Language Model (LLM) service. Desktop Genie acts as your universal frontend for AI conversations, with a magical genie-themed interface that makes AI interactions delightful and efficient.

## Features

- 🔌 **Universal LLM Support**: Connect to 8+ LLM providers with runtime switching
- 🪄 **Floating Desktop Widget**: Always-on-top genie character that stays visible on your desktop
- 💾 **Smart Memory**: Persistent settings and API configurations - set once, use forever
- 📋 **Export/Import**: Save and share your configurations easily
- ⚙️ **Custom System Prompts**: Per-provider system prompt configuration
- 💬 **Conversation Management**: Maintains chat history with context
- ✨ **Magical UI**: Animated genie with particle effects and smooth interactions
- 🔐 **Secure API Storage**: Encrypted storage for all API keys and credentials
- 📍 **System Tray Support**: Easy access through system tray icon
- 🎯 **Draggable Window**: Position your genie anywhere on screen
- 🎨 **Beautiful Design**: Gradient UI with mystical theme and animations
- 🖥️ **Cross-Platform**: Built with Electron for Windows, macOS, and Linux

### Supported LLM Providers

✅ **OpenAI** - GPT-4, GPT-3.5 (API & SDK)
✅ **Anthropic Claude** - Opus, Sonnet, Haiku
✅ **Google Gemini** - Pro, Flash, Ultra
✅ **Ollama** - Local models (Llama, Mistral, etc.)
✅ **Azure OpenAI** - Enterprise deployments
✅ **Claude via Vertex AI** - Google Cloud integration
✅ **Gemini via Vertex AI** - Google Cloud native
✅ **Custom Endpoints** - Any OpenAI-compatible API

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- API key from your preferred LLM provider

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/desktop-genie.git
cd desktop-genie
```

2. Install dependencies:
```bash
npm install
```

3. Quick Setup Wizard (Recommended):
```bash
# Start the server
npm run server

# In another terminal, run the setup wizard
node quickstart.js
```

4. Or configure manually via the UI:
   - Click the settings icon (⚙️) in the app
   - Select your preferred LLM provider
   - Enter API credentials
   - Test connection and save

#### Environment Variables (Optional)
Create a `.env` file for default settings:
```env
# Server port
PORT=3001

# Default provider (optional)
DEFAULT_PROVIDER=anthropic

# For quick testing (not recommended for production)
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
GEMINI_API_KEY=your_key_here
```

### Running the Application

#### Development Mode (with auto-reload):
```bash
npm run dev
```

#### Production Mode:
```bash
# Terminal 1: Start the backend server
npm run server

# Terminal 2: Start the Electron app
npm start
```

## Project Structure

```
desktop-genie/
├── main.js              # Electron main process
├── server.js            # Express backend server for LLM routing
├── renderer/            # Frontend files
│   ├── index.html       # Main UI
│   ├── renderer.js      # Frontend logic
│   ├── style.css        # Styling
│   └── assets/          # Images and icons
│       └── genie-icon.png
├── test-api.js          # API testing utility
├── package.json         # Project dependencies
├── .env                 # Environment variables (optional)
├── config/              # User settings (auto-created)
│   └── settings.json    # Persistent API keys and preferences
└── docker/              # Docker configurations
    ├── Dockerfile
    ├── docker-compose.yml
    └── docker-compose.dev.yml
```

## Architecture

The application follows a modular architecture designed for flexibility:

1. **Electron App** (`main.js`): 
   - Manages the desktop window positioning and transparency
   - Handles system tray integration
   - IPC communication between processes
   - Auto-starts the backend server
   - Manages persistent user settings

2. **Backend Server** (`server.js`): 
   - Universal LLM router supporting multiple providers
   - Manages conversation context and history
   - Handles API key management and validation
   - Provider-agnostic message formatting
   - Configurable system prompts per provider

3. **Frontend** (`renderer/`): 
   - Interactive UI with genie animation
   - Real-time chat interface
   - Settings panel for API configuration
   - Export functionality for conversations
   - Particle effects and visual feedback

## API Documentation

### Endpoints

#### `POST /api/chat`
Send a message to the genie and receive a response.

**Request:**
```json
{
  "message": "Hello genie!",
  "history": []
}
```

**Response:**
```json
{
  "response": "Greetings, master! How may I assist you today?",
  "success": true
}
```

#### `GET /api/health`
Check server status.

**Response:**
```json
{
  "status": "Genie server is alive and magical!"
}
```

## Usage Guide

### Interacting with the Genie

- **Chat**: Type your message and press Enter or click the send button
- **Move Window**: Drag the genie window by clicking and dragging anywhere on the window
- **Settings**: Click the settings icon to configure LLM provider and API keys
- **Export Chat**: Right-click to export conversation to clipboard or Excel
- **Hide**: Click the × button to hide to system tray
- **Show/Hide**: Click the system tray icon to toggle visibility
- **Quit**: Right-click system tray icon and select "Quit"

### Configuration Options

#### Supported LLM Providers

1. **OpenAI** (GPT-3.5, GPT-4)
   - API Key: OpenAI platform key
   - Models: gpt-4, gpt-3.5-turbo, etc.

2. **Anthropic** (Claude)
   - API Key: Anthropic console key
   - Models: claude-3-opus, claude-3-sonnet, etc.

3. **Google** (Gemini)
   - API Key: Google AI Studio key
   - Models: gemini-pro, gemini-ultra, etc.

4. **Custom Endpoints**
   - Support for local models (Ollama, LM Studio)
   - Custom API endpoints
   - Configurable request format

#### Setting Custom System Prompts

Access the settings panel to define custom system prompts for each provider:

```javascript
{
  "systemPrompt": "You are a helpful assistant specialized in...",
  "temperature": 0.7,
  "maxTokens": 2000
}
```

#### Adjust Window Position
Modify window coordinates in `main.js`:

```javascript
mainWindow = new BrowserWindow({
    x: width - 370,  // Adjust horizontal position
    y: height - 520, // Adjust vertical position
    // ...
});
```

## Development

### Testing the API
```bash
node test-api.js
```

### Docker Support

Build and run with Docker:
```bash
# Development
docker-compose -f docker-compose.dev.yml up

# Production
docker-compose up
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `LLM_API_KEY` | Your LLM provider API key | Configured in-app |
| `LLM_PROVIDER` | LLM provider (anthropic, openai, google, custom) | anthropic |
| `LLM_ENDPOINT` | Custom API endpoint URL | Provider default |
| `PORT` | Backend server port | 3001 |

## Troubleshooting

### Common Issues

1. **Server Connection Failed**
   - Ensure the backend server is running (`npm run server`)
   - Check that port 3001 is not in use
   - API configuration is saved in `config/settings.json`

2. **Genie Window Not Visible**
   - Check system tray for the genie icon
   - Window appears in bottom-right corner by default
   - On macOS, grant screen recording permissions if needed

3. **API Key Issues**
   - Verify your API key is valid for your chosen provider
   - Check the settings panel for correct provider selection
   - API keys are securely stored in local configuration
   - For custom endpoints, verify the URL format

4. **LLM Provider Connection**
   - Ensure you've selected the correct provider in settings
   - Check network connectivity
   - Verify API endpoint URLs for custom providers
   - Review rate limits for your API tier

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Roadmap

### Upcoming Features

- [ ] **Multi-API Management**: Store and switch between multiple API keys
- [ ] **Export Functionality**: Save conversations to clipboard and Excel
- [ ] **Custom System Prompts UI**: In-app editor for system prompts
- [ ] **Conversation Templates**: Pre-defined prompts and workflows
- [ ] **Theme Customization**: Multiple UI themes beyond the genie
- [ ] **Voice Input/Output**: Speech-to-text and text-to-speech integration
- [ ] **Plugin System**: Extend functionality with custom plugins
- [ ] **Multi-language Support**: Interface localization

## Security

- API keys are stored locally in encrypted format
- No data is sent to third parties except your chosen LLM provider
- All conversations are stored locally on your machine
- Settings persist in your user configuration directory

## Acknowledgments

- The open-source community for various LLM integrations
- Electron community for the excellent framework
- All contributors and users of Desktop Genie

## Support

For issues, questions, or suggestions, please open an issue on GitHub.
