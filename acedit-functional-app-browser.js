// Modified version of acedit-functional-app.tsx for direct browser use

// Define the AcedITApp component
const AcedITApp = () => {
  const [isListening, setIsListening] = React.useState(false);
  const [isScreenMonitoring, setIsScreenMonitoring] = React.useState(false);
  const [transcript, setTranscript] = React.useState('');
  const [aiInsights, setAiInsights] = React.useState([]);
  const [meetingNotes, setMeetingNotes] = React.useState('');
  const [currentSpeaker, setCurrentSpeaker] = React.useState('');
  const [meetingDuration, setMeetingDuration] = React.useState(0);
  const [participants, setParticipants] = React.useState(['You']);
  const [aiSuggestions, setAiSuggestions] = React.useState([]);
  const [currentPlan, setCurrentPlan] = React.useState('free');
  const [isInitializing, setIsInitializing] = React.useState(true);
  const [isAiReady, setIsAiReady] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [error, setError] = React.useState(null);
  
  const timerRef = React.useRef(null);
  const recognitionRef = React.useRef(null);
  const screenMonitorRef = React.useRef(null);
  
  // Initialize the application
  React.useEffect(() => {
    // Simulate AI initialization
    setTimeout(() => {
      setIsInitializing(false);
      setIsAiReady(true);
    }, 3000);
    
    // Set up meeting duration timer
    timerRef.current = setInterval(() => {
      setMeetingDuration(prev => prev + 1);
    }, 1000);
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) recognitionRef.current();
      if (screenMonitorRef.current) screenMonitorRef.current();
    };
  }, []);
  
  // Handle plan change
  const handlePlanChange = (plan) => {
    setCurrentPlan(plan);
  };
  
  // Toggle listening state
  const toggleListening = () => {
    if (isListening) {
      // Stop listening
      if (recognitionRef.current) {
        recognitionRef.current();
        recognitionRef.current = null;
      }
      setIsListening(false);
    } else {
      // Start listening
      setIsListening(true);
      
      // Simulate speech recognition
      recognitionRef.current = () => {
        console.log('Speech recognition stopped');
      };
      
      // Simulate transcription
      const phrases = [
        "Let's discuss the project timeline.",
        "I think we need to allocate more resources.",
        "What's the status on the budget approval?",
        "The client meeting went well yesterday.",
        "We should proceed with Phase 2 next week.",
        "Does anyone have questions about the implementation?",
        "The team has made significant progress.",
        "We need to address the pending issues."
      ];
      
      let index = 0;
      const transcriptionInterval = setInterval(() => {
        if (index < phrases.length) {
          const newPhrase = phrases[index];
          setTranscript(prev => prev + (prev ? '\n' : '') + newPhrase);
          
          // Generate AI insights for each phrase
          setTimeout(() => {
            setAiInsights(prev => [
              ...prev,
              {
                id: Date.now(),
                type: Math.random() > 0.5 ? 'key_point' : 'action_item',
                text: newPhrase
              }
            ]);
          }, 1000);
          
          index++;
        } else {
          clearInterval(transcriptionInterval);
        }
      }, 5000);
      
      recognitionRef.current = () => {
        clearInterval(transcriptionInterval);
      };
    }
  };
  
  // Toggle screen monitoring
  const toggleScreenMonitoring = () => {
    if (isScreenMonitoring) {
      // Stop monitoring
      if (screenMonitorRef.current) {
        screenMonitorRef.current();
        screenMonitorRef.current = null;
      }
      setIsScreenMonitoring(false);
    } else {
      // Start monitoring
      setIsScreenMonitoring(true);
      
      // Simulate screen content detection
      const contentTypes = [
        'presentation_slide',
        'spreadsheet',
        'document',
        'code',
        'diagram'
      ];
      
      const monitoringInterval = setInterval(() => {
        const randomContentType = contentTypes[Math.floor(Math.random() * contentTypes.length)];
        
        // Generate appropriate content based on type
        let detectedContent = {
          type: randomContentType,
          text: ''
        };
        
        switch (randomContentType) {
          case 'presentation_slide':
            detectedContent.text = 'Slide: Q3 Marketing Strategy';
            break;
          case 'spreadsheet':
            detectedContent.text = 'Budget Forecast 2025';
            break;
          case 'document':
            detectedContent.text = 'Project Requirements Document';
            break;
          case 'code':
            detectedContent.text = 'function processData() { ... }';
            break;
          case 'diagram':
            detectedContent.text = 'System Architecture Diagram';
            break;
        }
        
        setAiSuggestions(prev => [
          ...prev,
          {
            id: Date.now(),
            content: `Suggestion for ${detectedContent.text}: Consider adding more details.`
          }
        ]);
      }, 8000);
      
      screenMonitorRef.current = () => {
        clearInterval(monitoringInterval);
      };
    }
  };
  
  // Generate meeting notes
  const generateNotes = () => {
    const notes = `
# Meeting Notes
## Summary
${transcript.slice(0, 100)}...

## Key Points
${aiInsights.filter(i => i.type === 'key_point').map(i => `- ${i.text}`).join('\n')}

## Action Items
${aiInsights.filter(i => i.type === 'action_item').map(i => `- ${i.text}`).join('\n')}
`;
    
    setMeetingNotes(notes);
  };
  
  // Format time (seconds to MM:SS)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Render loading screen during initialization
  if (isInitializing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-cyan-400 p-4">
        <div className="animate-spin mb-8">
          <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M12 6v6l4 2"></path>
          </svg>
        </div>
        <h1 className="text-4xl font-bold mb-4">AcedIT</h1>
        <p className="text-lg">[ INITIALIZING AI SYSTEMS... ]</p>
      </div>
    );
  }
  
  // Main application UI
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 p-4">
      {/* Header */}
      <header className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-cyan-400 mr-2">AcedIT</h1>
          <span className={`px-2 py-1 rounded text-xs ${isAiReady ? 'bg-green-900 text-green-400' : 'bg-red-900 text-red-400'}`}>
            {isAiReady ? 'AI READY' : 'AI OFFLINE'}
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Plan selector */}
          <div className="flex items-center space-x-2">
            <span className={`cursor-pointer px-3 py-1 rounded-l-md ${currentPlan === 'free' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                  onClick={() => handlePlanChange('free')}>
              Free
            </span>
            <span className={`cursor-pointer px-3 py-1 rounded-r-md ${currentPlan === 'pro' ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                  onClick={() => handlePlanChange('pro')}>
              Pro
            </span>
          </div>
          
          {/* Settings button */}
          <button 
            className="p-2 rounded-full hover:bg-gray-800"
            onClick={() => setShowSettings(!showSettings)}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        </div>
      </header>
      
      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Transcription */}
        <div className="lg:col-span-2">
          <div className="bg-gray-900 rounded-lg p-4 mb-6 cyber-glow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-cyan-400">Live Transcript</h2>
              <div className="flex items-center">
                <span className="text-xs text-gray-400 mr-2">{formatTime(meetingDuration)}</span>
                <button 
                  className={`p-2 rounded-full ${isListening ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                  onClick={toggleListening}
                >
                  {isListening ? (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                      <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
                      <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path>
                      <line x1="12" y1="19" x2="12" y2="23"></line>
                      <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                      <line x1="12" y1="19" x2="12" y2="23"></line>
                      <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                  )}
                </button>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded p-4 h-64 overflow-y-auto">
              {transcript ? (
                <p className="whitespace-pre-line">{transcript}</p>
              ) : (
                <p className="text-gray-500 italic">Transcript will appear here when you start listening...</p>
              )}
            </div>
          </div>
          
          {/* Meeting Notes */}
          <div className="bg-gray-900 rounded-lg p-4 cyber-glow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-cyan-400">Meeting Notes</h2>
              <div className="flex space-x-2">
                <button 
                  className="px-3 py-1 bg-cyan-700 hover:bg-cyan-600 rounded text-sm"
                  onClick={generateNotes}
                >
                  Generate Notes
                </button>
                <button 
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                  disabled={!meetingNotes}
                >
                  Export
                </button>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded p-4 h-64 overflow-y-auto">
              {meetingNotes ? (
                <pre className="whitespace-pre-line font-mono text-sm">{meetingNotes}</pre>
              ) : (
                <p className="text-gray-500 italic">Click "Generate Notes" to create meeting notes from the transcript and insights...</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Right column - AI Insights & Screen Analysis */}
        <div>
          {/* AI Insights */}
          <div className="bg-gray-900 rounded-lg p-4 mb-6 cyber-glow">
            <h2 className="text-xl font-semibold text-cyan-400 mb-4">AI Insights</h2>
            <div className="bg-gray-800 rounded p-4 h-64 overflow-y-auto">
              {aiInsights.length > 0 ? (
                <ul className="space-y-3">
                  {aiInsights.map(insight => (
                    <li key={insight.id} className="border-l-2 pl-3 py-1 border-cyan-500">
                      <span className="text-xs uppercase font-bold text-cyan-400 block">{insight.type.replace('_', ' ')}</span>
                      <p>{insight.text}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">AI insights will appear here as you speak...</p>
              )}
            </div>
          </div>
          
          {/* Screen Analysis (Pro only) */}
          <div className={`bg-gray-900 rounded-lg p-4 cyber-glow ${currentPlan !== 'pro' ? 'opacity-50' : ''}`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-cyan-400">Screen Analysis</h2>
              <div className="flex items-center">
                {currentPlan !== 'pro' && (
                  <span className="text-xs bg-purple-900 text-purple-300 px-2 py-1 rounded mr-2">PRO</span>
                )}
                <button 
                  className={`p-2 rounded-full ${isScreenMonitoring ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                  onClick={toggleScreenMonitoring}
                  disabled={currentPlan !== 'pro'}
                >
                  {isScreenMonitoring ? (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
            </div>
            
            <div className="bg-gray-800 rounded p-4 h-48 overflow-y-auto">
              {currentPlan === 'pro' ? (
                aiSuggestions.length > 0 ? (
                  <ul className="space-y-3">
                    {aiSuggestions.map(suggestion => (
                      <li key={suggestion.id} className="border-l-2 pl-3 py-1 border-purple-500">
                        <p>{suggestion.content}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">{isScreenMonitoring ? 'Analyzing your screen content...' : 'Click the eye icon to start screen analysis...'}</p>
                )
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <svg className="w-12 h-12 text-purple-500 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                  <p className="text-center text-gray-400">Upgrade to Pro to unlock Screen Analysis</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="mt-8 border-t border-gray-800 pt-4 text-gray-500 text-sm">
        <div className="flex justify-between items-center">
          <div>
            <p>AcedIT v1.0.0 | AI-Powered Meeting Assistant</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`inline-block w-2 h-2 rounded-full ${isAiReady ? 'bg-green-500' : 'bg-red-500'}`}></span>
            <span>{isAiReady ? 'AI Connected' : 'AI Disconnected'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Export the component
window.AcedITApp = AcedITApp;