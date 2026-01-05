# Adding Chatbot with Separate Node.js Backend - Complete Guide

## Overview
This guide explains how to add an AI Chatbot to your React ERP system with a separate Node.js backend server.

### Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    Your React ERP App                       │
│              (http://localhost:5173)                        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Chatbot Component (React)                           │   │
│  │  - Chat UI                                          │   │
│  │  - Message handling                                 │   │
│  │  - API calls to Node.js backend                     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓ HTTP/REST API
                           ↓ (axios/fetch)
┌─────────────────────────────────────────────────────────────┐
│              Chatbot Node.js Backend                         │
│              (http://localhost:3001)                        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Express Server                                      │   │
│  │  - /api/chat - Handle messages                      │   │
│  │  - /api/health - Server status                      │   │
│  │  - Chatbot logic & AI integration                   │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Step-by-Step Setup Guide

### PART 1: Creating Node.js Backend for Chatbot

#### Step 1: Create Backend Folder Structure

```
sbi-web/
├── src/                          (Your existing React app)
└── chatbot-backend/              ← Create this folder
    ├── node_modules/
    ├── src/
    │   ├── server.js
    │   ├── routes/
    │   │   └── chatRoutes.js
    │   ├── controllers/
    │   │   └── chatController.js
    │   ├── services/
    │   │   └── chatService.js
    │   ├── middleware/
    │   │   └── cors.js
    │   └── config/
    │       └── config.js
    ├── .env
    ├── .gitignore
    ├── package.json
    └── README.md
```

#### Step 2: Initialize Node.js Backend

Open terminal and run these commands:

```bash
# Navigate to your project root (sbi-web directory)
cd sbi-web

# Create backend folder
mkdir chatbot-backend
cd chatbot-backend

# Initialize npm
npm init -y

# Install required packages
npm install express cors dotenv axios
npm install --save-dev nodemon
```

#### Step 3: Create Backend Files

**File 1: `chatbot-backend/package.json` (Update scripts)**

```json
{
  "name": "sbi-chatbot-backend",
  "version": "1.0.0",
  "description": "Chatbot backend for SBI ERP",
  "main": "src/server.js",
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js"
  },
  "dependencies": {
    "axios": "^1.6.0",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

**File 2: `chatbot-backend/.env`**

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# CORS Settings
CORS_ORIGIN=http://localhost:5173

# Chatbot API Keys (if using external AI services)
# Example for OpenAI or other services
# CHATBOT_API_KEY=your_api_key_here
# AI_SERVICE_URL=https://api.openai.com/v1/chat/completions

# Database (optional - for storing chat history)
DB_HOST=localhost
DB_PORT=27017
DB_NAME=chatbot_db
```

**File 3: `chatbot-backend/.gitignore`**

```
node_modules/
.env
.env.local
.DS_Store
dist/
```

**File 4: `chatbot-backend/src/server.js` (Main Server File)**

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Health Check Route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Chatbot Backend is Running',
    timestamp: new Date().toISOString()
  });
});

// Chat Routes
app.use('/api', chatRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: err.message 
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🤖 Chatbot Backend running on http://localhost:${PORT}`);
  console.log(`📡 CORS enabled for: ${process.env.CORS_ORIGIN}`);
});
```

**File 5: `chatbot-backend/src/routes/chatRoutes.js`**

```javascript
const express = require('express');
const router = express.Router();
const { handleMessage } = require('../controllers/chatController');

// Route to handle chat messages
router.post('/chat', handleMessage);

module.exports = router;
```

**File 6: `chatbot-backend/src/controllers/chatController.js`**

```javascript
const chatService = require('../services/chatService');

/**
 * Handle incoming messages from React frontend
 * Request body: { message: "user message", conversationId: "optional" }
 * Response: { reply: "bot response", conversationId: "uuid" }
 */
const handleMessage = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }

    // Process message with chatbot service
    const response = await chatService.processMessage(message, conversationId);

    res.json({
      success: true,
      reply: response.reply,
      conversationId: response.conversationId,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in handleMessage:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      details: error.message 
    });
  }
};

module.exports = {
  handleMessage
};
```

**File 7: `chatbot-backend/src/services/chatService.js`**

```javascript
const { v4: uuidv4 } = require('uuid');

// In-memory storage (replace with database in production)
const conversations = new Map();

/**
 * Simple Chatbot Logic
 * In production, integrate with OpenAI, Claude, or other AI services
 */
const chatService = {
  processMessage: async (userMessage, conversationId) => {
    // Generate conversation ID if not provided
    if (!conversationId) {
      conversationId = uuidv4();
    }

    // Get or create conversation history
    if (!conversations.has(conversationId)) {
      conversations.set(conversationId, []);
    }

    const history = conversations.get(conversationId);
    
    // Add user message to history
    history.push({
      role: 'user',
      message: userMessage,
      timestamp: new Date().toISOString()
    });

    // Generate bot response (simple logic - replace with AI service)
    const botReply = generateBotResponse(userMessage, history);

    // Add bot response to history
    history.push({
      role: 'assistant',
      message: botReply,
      timestamp: new Date().toISOString()
    });

    return {
      reply: botReply,
      conversationId: conversationId
    };
  }
};

/**
 * Simple Chatbot Response Generator
 * Replace this with actual AI service (OpenAI, Hugging Face, etc.)
 */
function generateBotResponse(userMessage, history) {
  const lowerMessage = userMessage.toLowerCase();

  // Simple keyword-based responses
  const responses = {
    'hello': 'Hello! How can I help you with your ERP system today?',
    'hi': 'Hi there! What can I assist you with?',
    'help': 'I can help you with:\n- General ERP questions\n- Navigation help\n- Feature explanations\n- Order tracking',
    'order': 'I can help you track orders. Please provide the order ID or customer name.',
    'invoice': 'For invoice inquiries, please provide the invoice number.',
    'default': 'I\'m here to help! Could you please provide more details about what you need?'
  };

  for (const [keyword, response] of Object.entries(responses)) {
    if (lowerMessage.includes(keyword)) {
      return response;
    }
  }

  return responses.default;
}

module.exports = chatService;
```

---

### PART 2: Frontend Integration (React)

#### Step 1: Create Chatbot Component Folder

```
src/
└── common/
    └── chatbot/
        ├── ChatbotWidget.jsx          ← Main component
        ├── chatbotService.js          ← API calls
        └── chatbot.css
```

#### Step 2: Create Frontend Files

**File 1: `src/common/chatbot/chatbotService.js`**

```javascript
// API calls to Node.js chatbot backend
const CHATBOT_API_URL = import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3001/api';

export const chatbotService = {
  /**
   * Send message to chatbot backend
   * @param {string} message - User message
   * @param {string} conversationId - Conversation ID (optional)
   * @returns {Promise} - Bot response
   */
  sendMessage: async (message, conversationId) => {
    try {
      const response = await fetch(`${CHATBOT_API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          conversationId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();
      return data;

    } catch (error) {
      console.error('Chatbot API Error:', error);
      throw error;
    }
  },

  /**
   * Check if backend is running
   */
  healthCheck: async () => {
    try {
      const response = await fetch(`${CHATBOT_API_URL.replace('/api', '')}/api/health`);
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
};
```

**File 2: `src/common/chatbot/ChatbotWidget.jsx`**

```jsx
import React, { useState, useRef, useEffect } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import { SendOutlined, CloseOutlined, MessageOutlined } from '@ant-design/icons';
import { chatbotService } from './chatbotService';
import './chatbot.css';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  // Check backend connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      const connected = await chatbotService.healthCheck();
      setIsConnected(connected);
      if (connected) {
        setMessages([
          {
            id: Date.now(),
            role: 'assistant',
            text: 'Hello! I\'m your ERP Assistant. How can I help you today?'
          }
        ]);
      } else {
        setMessages([
          {
            id: Date.now(),
            role: 'system',
            text: 'Chatbot backend is not available. Please make sure it\'s running.'
          }
        ]);
      }
    };
    checkConnection();
  }, []);

  // Auto scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !isConnected || isLoading) return;

    const userMessage = inputValue;
    
    // Add user message to UI
    const userMsg = {
      id: Date.now(),
      role: 'user',
      text: userMessage
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Send to backend
      const response = await chatbotService.sendMessage(userMessage, conversationId);
      
      // Store conversation ID
      if (!conversationId) {
        setConversationId(response.conversationId);
      }

      // Add bot response to UI
      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        text: response.reply
      };
      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg = {
        id: Date.now() + 1,
        role: 'system',
        text: 'Sorry, something went wrong. Please try again.'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) {
    return (
      <Box
        onClick={() => setIsOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          width: 60,
          height: 60,
          borderRadius: '50%',
          backgroundColor: '#1976d2',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          zIndex: 999,
          transition: 'all 0.3s ease',
          '&:hover': {
            backgroundColor: '#1565c0',
            transform: 'scale(1.1)'
          }
        }}
      >
        <MessageOutlined style={{ fontSize: 24 }} />
      </Box>
    );
  }

  return (
    <Paper
      sx={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        width: 400,
        height: 600,
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        zIndex: 1000,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          backgroundColor: '#1976d2',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderRadius: '8px 8px 0 0'
        }}
      >
        <Typography variant="h6">ERP Assistant</Typography>
        <IconButton
          size="small"
          sx={{ color: 'white' }}
          onClick={() => setIsOpen(false)}
        >
          <CloseOutlined />
        </IconButton>
      </Box>

      {/* Connection Status */}
      {!isConnected && (
        <Box sx={{ p: 2, backgroundColor: '#ffebee', color: '#c62828' }}>
          <Typography variant="caption">
            ⚠️ Backend not connected
          </Typography>
        </Box>
      )}

      {/* Messages Container */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 2,
          backgroundColor: '#f5f5f5'
        }}
      >
        <Stack spacing={2}>
          {messages.map(msg => (
            <Box
              key={msg.id}
              sx={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
              }}
            >
              <Paper
                sx={{
                  p: 1.5,
                  maxWidth: '80%',
                  backgroundColor: msg.role === 'user' ? '#1976d2' : '#ffffff',
                  color: msg.role === 'user' ? 'white' : 'black',
                  borderRadius: 2
                }}
              >
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                  {msg.text}
                </Typography>
              </Paper>
            </Box>
          ))}
          {isLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
              <Paper sx={{ p: 1.5, backgroundColor: '#ffffff' }}>
                <Typography variant="body2">Typing...</Typography>
              </Paper>
            </Box>
          )}
          <div ref={messagesEndRef} />
        </Stack>
      </Box>

      <Divider />

      {/* Input Area */}
      <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Type a message..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={!isConnected || isLoading}
          multiline
          maxRows={4}
        />
        <IconButton
          onClick={handleSendMessage}
          disabled={!isConnected || isLoading || !inputValue.trim()}
          color="primary"
        >
          <SendOutlined />
        </IconButton>
      </Box>
    </Paper>
  );
};

export default ChatbotWidget;
```

**File 3: `src/common/chatbot/chatbot.css`**

```css
/* Optional CSS for additional styling */
.chatbot-widget {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

### PART 3: Frontend Configuration Changes

#### Step 1: Update Environment Variables

**File: `.env` or `.env.local` (in your React project root)**

```env
# Existing variables...
VITE_API_URL=https://your-api-endpoint.com

# NEW - Chatbot Backend
VITE_CHATBOT_API_URL=http://localhost:3001/api
```

#### Step 2: Update App.jsx to Include Chatbot

**File: `src/App.jsx`**

```jsx
import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AppRoutes from "./navigation/AppRoutes";
import AuthRoutes from "./navigation/AuthRoutes";
import ThemeCustomization from "./theme";
import { Toast, Loader, TreeView } from "./common";
import ChatbotWidget from "./common/chatbot/ChatbotWidget";  // ← Add this
import { eventListnerKeys, localStorageKeys } from "./utilities/constant";
// ... rest of imports

function App() {
  // ... existing code ...

  return (
    <>
      {/* Existing Theme Provider */}
      <ThemeCustomization>
        {/* Existing Routes */}
        {isLoggedIn ? <AppRoutes /> : <AuthRoutes />}
        
        {/* Global Components */}
        <Toast />
        <Loader />
        <TreeView />
        
        {/* NEW - Add Chatbot Widget */}
        {isLoggedIn && <ChatbotWidget />}
      </ThemeCustomization>
    </>
  );
}

export default App;
```

---

### PART 4: Final Folder Structure

After all steps, your project should look like:

```
sbi-web/
├── src/                                   (React Frontend)
│   ├── common/
│   │   ├── chatbot/                       ← NEW
│   │   │   ├── ChatbotWidget.jsx          ← NEW
│   │   │   ├── chatbotService.js          ← NEW
│   │   │   └── chatbot.css                ← NEW
│   │   ├── ... (other components)
│   ├── pages/
│   ├── redux/
│   ├── services/
│   ├── App.jsx                            (MODIFIED - added ChatbotWidget)
│   └── ... (other files)
│
├── chatbot-backend/                       ← NEW - Node.js Backend
│   ├── src/
│   │   ├── server.js                      ← NEW
│   │   ├── routes/
│   │   │   └── chatRoutes.js              ← NEW
│   │   ├── controllers/
│   │   │   └── chatController.js          ← NEW
│   │   ├── services/
│   │   │   └── chatService.js             ← NEW
│   │   ├── middleware/
│   │   └── config/
│   ├── .env                               ← NEW
│   ├── .gitignore                         ← NEW
│   ├── package.json                       ← NEW
│   └── README.md                          ← NEW
│
├── .env                                   (MODIFIED - added VITE_CHATBOT_API_URL)
├── vite.config.js
├── package.json
└── CHATBOT_SETUP_GUIDE.md                 (This file)
```

---

## Step-by-Step Execution

### Quick Start Guide

#### Terminal 1: Start React Frontend
```bash
cd sbi-web
npm run dev
# App runs at http://localhost:5173
```

#### Terminal 2: Start Chatbot Backend
```bash
cd sbi-web/chatbot-backend
npm install
npm run dev
# Backend runs at http://localhost:3001
```

Both should be running simultaneously. The chatbot widget will appear in the React app (bottom-right corner).

---

## Advanced Configuration

### Using OpenAI API (Optional)

To integrate with OpenAI instead of simple keyword matching:

**Update: `chatbot-backend/.env`**
```env
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-3.5-turbo
```

**Update: `chatbot-backend/src/services/chatService.js`**

```javascript
const axios = require('axios');

const chatService = {
  processMessage: async (userMessage, conversationId) => {
    if (!conversationId) {
      conversationId = uuidv4();
    }

    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful ERP system assistant.'
            },
            {
              role: 'user',
              content: userMessage
            }
          ]
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
          }
        }
      );

      return {
        reply: response.data.choices[0].message.content,
        conversationId: conversationId
      };
    } catch (error) {
      console.error('OpenAI API Error:', error);
      return {
        reply: 'Sorry, I encountered an error. Please try again.',
        conversationId: conversationId
      };
    }
  }
};

module.exports = chatService;
```

Then install axios:
```bash
cd chatbot-backend
npm install axios
```

---

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                        React App                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  ChatbotWidget Component                               │ │
│  │  ├─ State: messages, inputValue, conversationId       │ │
│  │  └─ Functions: handleSendMessage, handleKeyPress      │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  chatbotService.js                                     │ │
│  │  └─ sendMessage() → fetch POST /api/chat              │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
                    ↓ HTTP Request (JSON)
                    ↓ {message, conversationId}
┌──────────────────────────────────────────────────────────────┐
│              Node.js/Express Backend                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  POST /api/chat (chatRoutes.js)                        │ │
│  │  └─ Receives message from frontend                     │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  handleMessage() (chatController.js)                   │ │
│  │  └─ Validates & processes request                     │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  chatService.processMessage()                          │ │
│  │  ├─ Generate response                                  │ │
│  │  ├─ Store conversation history                         │ │
│  │  └─ Return reply & conversationId                      │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  HTTP Response (JSON)                                  │ │
│  │  {reply: "...", conversationId: "..."}                │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
                    ↓ HTTP Response
                    ↓ Back to Frontend
┌──────────────────────────────────────────────────────────────┐
│  ChatbotWidget displays message & updates state              │
└──────────────────────────────────────────────────────────────┘
```

---

## Troubleshooting

### Problem 1: CORS Error
**Error**: "Access to XMLHttpRequest blocked by CORS"

**Solution**: Check `.env` in chatbot-backend:
```env
CORS_ORIGIN=http://localhost:5173
```

### Problem 2: Connection Refused
**Error**: "Cannot connect to chatbot backend"

**Solution**:
1. Make sure Node.js backend is running: `npm run dev` in chatbot-backend folder
2. Check if port 3001 is available
3. Verify VITE_CHATBOT_API_URL in React .env file

### Problem 3: Messages Not Sending
**Solution**: Check browser console for errors, ensure both servers are running

---

## Next Steps

1. **Database Integration**: Replace in-memory storage with MongoDB or PostgreSQL
2. **Authentication**: Add JWT authentication to chatbot API
3. **Chat History**: Store conversations in database
4. **AI Integration**: Connect to OpenAI, Claude, or other AI services
5. **Admin Dashboard**: Create admin panel to view conversations
6. **Analytics**: Track chatbot usage and effectiveness

---

## Production Deployment

### Frontend (React)
```bash
npm run build
# Deploy to Vercel, Netlify, or AWS
```

### Backend (Node.js)
```bash
# Deploy to Heroku, Railway, AWS, or DigitalOcean
# Update VITE_CHATBOT_API_URL to production URL
VITE_CHATBOT_API_URL=https://your-chatbot-backend.com/api
```

---

## Summary of Changes

| Component | Type | Change |
|-----------|------|--------|
| `src/common/chatbot/` | New Folder | Created chatbot components |
| `src/App.jsx` | Modified | Added `<ChatbotWidget />` |
| `.env` | Modified | Added `VITE_CHATBOT_API_URL` |
| `chatbot-backend/` | New Folder | Created Node.js backend |
| `chatbot-backend/package.json` | New File | Backend dependencies |
| `chatbot-backend/.env` | New File | Backend configuration |
| `chatbot-backend/src/*` | New Files | Backend logic |

---

That's it! You now have a fully functional chatbot integrated with your React ERP system and a separate Node.js backend.

For questions or customization, refer to the respective framework documentation:
- React: https://react.dev
- Express.js: https://expressjs.com
- Material-UI: https://mui.com
