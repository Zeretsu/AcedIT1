# AcedIT - AI-Powered Meeting Assistant

## Overview
AcedIT is an intelligent meeting assistant that provides real-time transcription, AI insights, and smart meeting notes for your conversations and meetings.

## How to Run the Application

### Option 1: Using the Simple HTTP Server
1. Start the server:
   ```
   node server.js
   ```
2. Open your browser and navigate to:
   ```
   http://localhost:3001
   ```

### Option 2: Using npm
1. Install dependencies:
   ```
   npm install
   ```
2. Start the application:
   ```
   npm start
   ```
3. Open your browser and navigate to the URL shown in the terminal.

## Features
- Real-time transcription
- AI-powered insights
- Automatic meeting notes generation
- Screen content analysis (Pro plan)
- Speaker identification (Pro plan)

## Application Structure
```
acedit/
├── index.html              # Main HTML entry point
├── acedit-functional-app.tsx  # Main application component
├── server.js               # Simple server for development
├── package.json            # Project dependencies
├── .env                    # Environment variables
└── src/
    ├── components/         # React components
    │   └── PlanManager.js  # Subscription plan management
    ├── services/
    │   └── aiService.js    # AI service integration
    └── utils/              # Utility functions
        ├── whisperLoader.js       # Speech recognition utilities
        ├── huggingFaceUtils.js    # Text analysis utilities
        └── screenAnalysisUtils.js # Screen analysis utilities
```

## Troubleshooting
- If the application doesn't load, check the browser console for errors.
- Make sure all required files are present in the correct directories.
- If you encounter CORS issues, make sure you're running the application through the provided server.

## License
This project is licensed under the MIT License.