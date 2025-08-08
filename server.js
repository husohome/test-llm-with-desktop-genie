require('dotenv').config();
const express = require('express');
const cors = require('cors');
const ProviderFactory = require('./providers/ProviderFactory');
const ConfigurationManager = require('./providers/utils/ConfigurationManager');
const SecureKeyManager = require('./providers/utils/SecureKeyManager');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increase limit for config payloads

// Initialize provider system
let currentProvider = null;

// Load initial provider
async function initializeProvider() {
  try {
    // Check if we have stored API keys
    const config = ConfigurationManager.getConfig();
    
    // Try to get API key from environment or secure storage
    if (process.env.ANTHROPIC_API_KEY && !ConfigurationManager.getApiKey('anthropic')) {
      SecureKeyManager.storeApiKey('anthropic', process.env.ANTHROPIC_API_KEY);
      ConfigurationManager.updateProviderConfig('anthropic', {
        apiKey: process.env.ANTHROPIC_API_KEY,
        enabled: true
      });
    }

    // Get active provider
    currentProvider = await ProviderFactory.getActiveProvider();
    console.log(`Initialized with provider: ${ConfigurationManager.getActiveProviderConfig().name}`);
  } catch (error) {
    console.error('Failed to initialize provider:', error.message);
    console.log('Server will start without active provider. Configure via API.');
  }
}

// Initialize on startup
initializeProvider();

// Chat endpoint with dynamic provider support
app.post('/api/chat', async (req, res) => {
  try {
    const { 
      message, 
      history = [], 
      provider: requestProvider,
      config: requestConfig,
      systemPrompt: customSystemPrompt
    } = req.body;

    // Use request-specific provider if specified
    let provider = currentProvider;
    if (requestProvider) {
      provider = await ProviderFactory.getProvider(requestProvider, requestConfig);
      if (!provider.isInitialized) {
        await provider.initialize();
      }
    }

    if (!provider) {
      return res.status(503).json({
        error: 'No LLM provider configured',
        success: false,
        needsConfiguration: true
      });
    }

    // Get system prompt
    const systemPrompt = customSystemPrompt || ConfigurationManager.getSystemPrompt('genie');

    // Call the provider
    const response = await provider.chat({
      messages: history.concat([{ role: 'user', content: message }]),
      systemPrompt,
      temperature: requestConfig?.temperature,
      maxTokens: requestConfig?.maxTokens,
      model: requestConfig?.model
    });

    res.json({
      response: response.content,
      success: true,
      provider: provider.name,
      model: response.model
    });
  } catch (error) {
    console.error('Error calling LLM provider:', error);
    res.status(500).json({
      error: 'Failed to get response from the provider',
      details: error.message,
      success: false,
      provider: currentProvider?.name
    });
  }
});

// Configuration API endpoints

// Get current configuration (UI-safe)
app.get('/api/config', (req, res) => {
  try {
    const config = ConfigurationManager.getUIConfig();
    const providers = ProviderFactory.listAvailableProviders();
    
    res.json({
      success: true,
      config,
      providers,
      activeProvider: ConfigurationManager.getActiveProviderConfig().name
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update provider configuration
app.post('/api/config/provider', async (req, res) => {
  try {
    const { provider, config } = req.body;
    
    if (!provider || !config) {
      return res.status(400).json({
        success: false,
        error: 'Provider and config are required'
      });
    }

    // Store API key securely if provided
    if (config.apiKey) {
      SecureKeyManager.storeApiKey(provider, config.apiKey);
      // Don't store raw API key in config
      config.apiKey = '***STORED***';
    }

    // Store service account if provided
    if (config.serviceAccountKey) {
      SecureKeyManager.storeServiceAccount(provider, config.serviceAccountKey);
      config.serviceAccountKey = '***STORED***';
    }

    // Update configuration
    const updatedConfig = ConfigurationManager.updateProviderConfig(provider, config);
    
    // Reinitialize provider if it's the active one
    if (ConfigurationManager.getActiveProviderConfig().name === provider) {
      currentProvider = await ProviderFactory.getActiveProvider();
    }

    res.json({
      success: true,
      provider,
      config: updatedConfig
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Set active provider
app.post('/api/config/active-provider', async (req, res) => {
  try {
    const { provider } = req.body;
    
    if (!provider) {
      return res.status(400).json({
        success: false,
        error: 'Provider is required'
      });
    }

    // Set active provider
    ConfigurationManager.setActiveProvider(provider);
    
    // Load the new active provider
    currentProvider = await ProviderFactory.getActiveProvider();

    res.json({
      success: true,
      activeProvider: provider,
      info: currentProvider.getInfo()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Test provider connection
app.post('/api/config/test', async (req, res) => {
  try {
    const { provider, config } = req.body;
    
    if (!provider) {
      return res.status(400).json({
        success: false,
        error: 'Provider is required'
      });
    }

    // Get stored API key if not provided
    let testConfig = { ...config };
    if (!testConfig.apiKey && ProviderFactory.requiresApiKey(provider)) {
      testConfig.apiKey = SecureKeyManager.getApiKey(provider);
    }
    if (!testConfig.serviceAccountKey && (provider.includes('vertexai'))) {
      testConfig.serviceAccountKey = SecureKeyManager.getServiceAccount(provider);
    }

    // Test the provider
    const result = await ProviderFactory.testProviderConfig(provider, testConfig);

    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update system prompt
app.post('/api/config/system-prompt', (req, res) => {
  try {
    const { key, prompt } = req.body;
    
    if (!key || !prompt) {
      return res.status(400).json({
        success: false,
        error: 'Key and prompt are required'
      });
    }

    const prompts = ConfigurationManager.updateSystemPrompt(key, prompt);

    res.json({
      success: true,
      prompts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update UI settings
app.post('/api/config/ui', (req, res) => {
  try {
    const { settings } = req.body;
    
    if (!settings) {
      return res.status(400).json({
        success: false,
        error: 'Settings are required'
      });
    }

    const uiConfig = ConfigurationManager.updateUISettings(settings);

    res.json({
      success: true,
      ui: uiConfig
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// List stored API keys (without exposing them)
app.get('/api/config/keys', (req, res) => {
  try {
    const keys = SecureKeyManager.listStoredKeys();
    
    res.json({
      success: true,
      keys
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Remove API key
app.delete('/api/config/keys/:provider', (req, res) => {
  try {
    const { provider } = req.params;
    
    SecureKeyManager.removeApiKey(provider);
    
    // Clear from config
    ConfigurationManager.updateProviderConfig(provider, {
      apiKey: ''
    });

    res.json({
      success: true,
      message: `API key for ${provider} removed`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Export configuration
app.get('/api/config/export', (req, res) => {
  try {
    const config = ConfigurationManager.exportConfig();
    
    res.json({
      success: true,
      config,
      timestamp: Date.now()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Import configuration
app.post('/api/config/import', async (req, res) => {
  try {
    const { config, overwriteKeys = false } = req.body;
    
    if (!config) {
      return res.status(400).json({
        success: false,
        error: 'Configuration is required'
      });
    }

    const imported = ConfigurationManager.importConfig(config, overwriteKeys);
    
    // Reinitialize provider
    currentProvider = await ProviderFactory.getActiveProvider();

    res.json({
      success: true,
      config: imported
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Reset configuration to defaults
app.post('/api/config/reset', async (req, res) => {
  try {
    const config = ConfigurationManager.resetToDefaults();
    
    // Clear all stored keys
    SecureKeyManager.clearAllKeys();
    
    // Reinitialize provider
    await initializeProvider();

    res.json({
      success: true,
      config,
      message: 'Configuration reset to defaults'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get provider information
app.get('/api/providers', (req, res) => {
  try {
    const providers = ProviderFactory.listAvailableProviders();
    const activeProvider = currentProvider ? currentProvider.getInfo() : null;
    
    res.json({
      success: true,
      providers,
      activeProvider
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  const providerStatus = currentProvider ? {
    name: currentProvider.name,
    initialized: currentProvider.isInitialized,
    model: currentProvider.defaultModel
  } : null;
  
  res.json({ 
    status: 'Genie server is alive and magical!',
    provider: providerStatus,
    configurable: true,
    version: '2.0.0'
  });
});

app.listen(PORT, () => {
  console.log(`🧞 Genie server is running on port ${PORT}`);
  console.log(`   Provider system: ACTIVE`);
  console.log(`   Configuration API: ENABLED`);
  console.log(`   Supported providers: ${Object.keys(ProviderFactory.providerMap).join(', ')}`);
});