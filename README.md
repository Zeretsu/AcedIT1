# AcedIT - AI-Powered Meeting Assistant

AcedIT is an intelligent meeting assistant that provides real-time transcription, AI insights, and smart meeting notes for your conversations and meetings.

## Features

### Basic Features (Free Plan)
- **Real-time Speech-to-Text**: Transcribe your meetings in real-time using browser-based speech recognition
- **Basic AI Insights**: Get simple AI-generated insights about your conversation
- **Meeting Notes Generation**: Automatically extract key points from your meetings
- **Transcript Export**: Save and share your meeting transcripts

### Pro Features
- **Enhanced Speech Recognition**: More accurate transcription using advanced models
- **Advanced AI Analysis**: Get deeper insights and more detailed analysis of your meetings
- **Speaker Identification**: Automatically identify different speakers in the conversation
- **Screen Content Analysis**: Get AI suggestions based on what's displayed on your screen
- **Custom Meeting Context**: Set and track meeting topics and agenda items

## Technology Stack

AcedIT uses a combination of free and open-source AI technologies:

- **Speech Recognition**: Web Speech API with Whisper.js fallback
- **Text Analysis**: Hugging Face free inference API
- **Screen Analysis**: Browser-based TensorFlow.js for image analysis
- **UI Framework**: React with Tailwind CSS

## Setup Instructions

### Prerequisites
- Node.js 14.x or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/acedit.git
cd acedit
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Create a `.env` file in the root directory with the following variables (optional):
```
REACT_APP_HUGGINGFACE_API_KEY=your_huggingface_api_key
```

4. Start the development server:
```bash
npm start
# or
yarn start
```

5. Open your browser and navigate to `http://localhost:3000`

## Usage

1. **Start a Meeting**: Click the "Start Listening" button to begin transcription
2. **View Transcription**: See the real-time transcription in the "Live Transcript" panel
3. **AI Insights**: Check the "AI Insights" panel for automatically generated insights
4. **Meeting Notes**: Review and export automatically generated meeting notes
5. **Screen Analysis** (Pro): Click "Screen Monitor" to get AI suggestions based on your screen content
6. **Switch Plans**: Toggle between Free and Pro plans using the plan selector in the header

## Implementation Details

### AI Services

AcedIT uses several free AI services:

1. **Speech Recognition**:
   - Primary: Web Speech API (built into modern browsers)
   - Fallback: Whisper.js (open-source, runs in browser)

2. **Text Analysis**:
   - Primary: Hugging Face Inference API (free tier)
   - Fallback: Rule-based analysis for when API is unavailable

3. **Screen Analysis**:
   - Primary: TensorFlow.js with MobileNet model
   - Fallback: Basic color and pattern analysis

### Offline Capabilities

Many features work offline or with limited connectivity:

- Speech recognition can fall back to Whisper.js (runs locally in browser)
- Text analysis has rule-based fallbacks when API is unavailable
- Screen analysis can use basic image processing when TensorFlow.js is unavailable

## License

MIT License

## Acknowledgements

- [Whisper.js](https://github.com/xenova/whisper-web) for browser-based speech recognition
- [Hugging Face](https://huggingface.co/) for free AI model inference
- [TensorFlow.js](https://www.tensorflow.org/js) for browser-based machine learning
- [Lucide React](https://lucide.dev/) for beautiful icons