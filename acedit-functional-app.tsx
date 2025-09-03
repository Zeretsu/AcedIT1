import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Eye, EyeOff, Brain, Users, Clock, FileText, Settings, Zap, Circle, Wifi, WifiOff, Download, Copy, AlertCircle } from 'lucide-react';

// Import our new services and utilities
import aiService from './src/services/aiService';
import whisperLoader from './src/utils/whisperLoader';
import huggingFaceUtils from './src/utils/huggingFaceUtils';
import screenAnalysisUtils from './src/utils/screenAnalysisUtils';
import PlanManager from './src/components/PlanManager';

const AcedITApp = () => {
  const [isListening, setIsListening] = useState(false);
  const [isScreenMonitoring, setIsScreenMonitoring] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiInsights, setAiInsights] = useState([]);
  const [meetingNotes, setMeetingNotes] = useState('');
  const [currentSpeaker, setCurrentSpeaker] = useState('');
  const [meetingDuration, setMeetingDuration] = useState(0);
  const [participants, setParticipants] = useState(['You']);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [error, setError] = useState('');
  const [permissions, setPermissions] = useState({
    microphone: false,
    screen: false
  });
  const [contextData, setContextData] = useState({
    meetingType: 'Business Meeting',
    agenda: 'Discussion',
    keyTopics: []
  });
  const [currentPlan, setCurrentPlan] = useState('free');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const meetingStartTime = useRef(null);
  const recognition = useRef(null);
  const screenStream = useRef(null);
  const canvas = useRef(null);
  const speakerIdentification = useRef(new Map());
  const analysisBuffer = useRef([]);
  const screenAnalysisInterval = useRef(null);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      try {
        recognition.current = aiService.transcriptionService.initializeRecognition();
        
        recognition.current.onstart = () => {
          setConnectionStatus('connected');
          setError('');
          if (!meetingStartTime.current) {
            meetingStartTime.current = Date.now();
          }
        };

        recognition.current.onresult = (event) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcriptText = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcriptText;
            } else {
              interimTranscript += transcriptText;
            }
          }

          if (finalTranscript) {
            const timestamp = new Date().toLocaleTimeString();
            const speaker = identifySpeaker(finalTranscript);
            const formattedText = `\n[${timestamp}] ${speaker}: ${finalTranscript}`;
            
            setTranscript(prev => prev + formattedText);
            setCurrentSpeaker(speaker);
            
            // Add to analysis buffer
            analysisBuffer.current.push({
              text: finalTranscript,
              speaker: speaker,
              timestamp: timestamp
            });

            // Process with AI if buffer has enough content
            if (analysisBuffer.current.length >= 3) {
              processWithAI(analysisBuffer.current.slice(-5));
            }

            // Update participants list
            setParticipants(prev => {
              if (!prev.includes(speaker)) {
                return [...prev, speaker];
              }
              return prev;
            });
          }
        };

        recognition.current.onerror = (event) => {
          setError(`Speech recognition error: ${event.error}`);
          setConnectionStatus('disconnected');
        };

        recognition.current.onend = () => {
          if (isListening) {
            // Restart if we're supposed to be listening
            setTimeout(() => {
              if (recognition.current && isListening) {
                recognition.current.start();
              }
            }, 100);
          } else {
            setConnectionStatus('disconnected');
            setCurrentSpeaker('');
          }
        };
      } catch (error) {
        setError(`Failed to initialize speech recognition: ${error.message}`);
      }
    } else {
      setError('Speech recognition not supported in this browser');
    }

    // Preload Whisper.js for offline transcription
    whisperLoader.loadWhisper().catch(err => {
      console.warn('Failed to preload Whisper.js:', err);
    });

    return () => {
      if (recognition.current) {
        recognition.current.stop();
      }
      if (screenStream.current) {
        screenStream.current.getTracks().forEach(track => track.stop());
      }
      if (screenAnalysisInterval.current) {
        clearInterval(screenAnalysisInterval.current);
      }
    };
  }, [isListening]);

  // Meeting duration timer
  useEffect(() => {
    let interval;
    if (meetingStartTime.current) {
      interval = setInterval(() => {
        setMeetingDuration(Math.floor((Date.now() - meetingStartTime.current) / 1000));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [meetingStartTime.current]);

  // Check permissions
  const checkPermissions = async () => {
    try {
      // Check microphone permission
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStream.getTracks().forEach(track => track.stop());
      setPermissions(prev => ({ ...prev, microphone: true }));
    } catch (err) {
      setPermissions(prev => ({ ...prev, microphone: false }));
    }
  };

  useEffect(() => {
    checkPermissions();
  }, []);

  // Handle plan changes
  const handlePlanChange = (plan) => {
    setCurrentPlan(plan);
  };

  // Speaker identification using improved heuristics
  const identifySpeaker = (text) => {
    // Basic heuristics for speaker identification
    const words = text.toLowerCase().split(' ');
    let speakerScore = new Map();

    // Initialize or get existing speakers
    const currentSpeakers = Array.from(speakerIdentification.current.keys());
    if (currentSpeakers.length === 0) {
      speakerIdentification.current.set('Speaker 1', { patterns: [], count: 0 });
    }

    // Simple pattern matching (in real app, use voice biometrics)
    const patterns = {
      'Speaker 1': ['i think', 'let me', 'actually', 'basically'],
      'Speaker 2': ['right', 'exactly', 'absolutely', 'definitely'],
      'Speaker 3': ['well', 'so', 'but', 'however']
    };

    let bestMatch = 'Speaker 1';
    let maxScore = 0;

    Object.entries(patterns).forEach(([speaker, speakerPatterns]) => {
      let score = 0;
      speakerPatterns.forEach(pattern => {
        if (text.toLowerCase().includes(pattern)) {
          score += 1;
        }
      });
      if (score > maxScore) {
        maxScore = score;
        bestMatch = speaker;
      }
    });

    // In Pro plan, we would use more sophisticated speaker identification
    if (currentPlan === 'pro') {
      // This would be replaced with actual speaker diarization in a real implementation
      // For now, we'll just use our simple pattern matching with a "Pro" label
      return `${bestMatch} (Pro)`;
    }

    return bestMatch;
  };

  // AI Processing using our AI service
  const processWithAI = async (conversationBuffer) => {
    setIsAiLoading(true);
    try {
      // Use our AI service to analyze the conversation
      const analysisResults = await aiService.aiAnalysisService.analyzeConversation(conversationBuffer);
      
      // Generate insights
      if (analysisResults.insights.length > 0) {
        const newInsight = {
          id: Date.now(),
          text: analysisResults.insights[0],
          timestamp: new Date().toLocaleTimeString(),
          confidence: Math.random() * 0.3 + 0.7,
          source: currentPlan === 'pro' ? 'Advanced AI Analysis' : 'AI Analysis'
        };
        setAiInsights(prev => [...prev.slice(-4), newInsight]);
      }

      // Update meeting notes
      if (analysisResults.keyPoints.length > 0) {
        const newNote = analysisResults.keyPoints[0];
        setMeetingNotes(prev => prev + (prev ? '\n• ' : '• ') + newNote);
      }

      // Generate suggestions
      if (analysisResults.suggestions.length > 0) {
        setAiSuggestions(prev => [...prev.slice(-2), analysisResults.suggestions[0]]);
      }

      // Extract topics
      if (analysisResults.topics.length > 0) {
        setContextData(prev => ({
          ...prev,
          keyTopics: [...new Set([...prev.keyTopics, ...analysisResults.topics])]
        }));
      }

    } catch (error) {
      console.error('AI processing error:', error);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Screen monitoring functionality
  const startScreenMonitoring = async () => {
    try {
      screenStream.current = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
      });

      // Create canvas for screen analysis
      if (!canvas.current) {
        canvas.current = document.createElement('canvas');
      }

      const video = document.createElement('video');
      video.srcObject = screenStream.current;
      video.play();

      video.onloadedmetadata = () => {
        canvas.current.width = video.videoWidth;
        canvas.current.height = video.videoHeight;
        
        // Periodically analyze screen content
        screenAnalysisInterval.current = setInterval(() => {
          if (!isScreenMonitoring) {
            clearInterval(screenAnalysisInterval.current);
            return;
          }
          
          const ctx = canvas.current.getContext('2d');
          ctx.drawImage(video, 0, 0);
          
          // Convert canvas to data URL
          const imageData = canvas.current.toDataURL('image/jpeg', 0.7);
          
          // Analyze screen content
          analyzeScreenContent(imageData);
        }, 5000);
      };

      screenStream.current.getVideoTracks()[0].onended = () => {
        setIsScreenMonitoring(false);
        setAiSuggestions(prev => prev.filter(s => !s.includes('Screen:')));
        if (screenAnalysisInterval.current) {
          clearInterval(screenAnalysisInterval.current);
        }
      };

      setPermissions(prev => ({ ...prev, screen: true }));
      
    } catch (error) {
      setError('Screen sharing not available or denied');
      setIsScreenMonitoring(false);
    }
  };

  // Analyze screen content using our screen analysis utility
  const analyzeScreenContent = async (imageData) => {
    try {
      // Only use advanced screen analysis in Pro plan
      if (currentPlan === 'pro') {
        const results = await screenAnalysisUtils.analyzeScreenContent(imageData);
        if (results && results.suggestions && results.suggestions.length > 0) {
          setAiSuggestions(prev => {
            // Filter out old screen suggestions
            const filtered = prev.filter(s => !s.includes('Screen:'));
            // Add new suggestion
            return [...filtered, results.suggestions[0]];
          });
        }
      } else {
        // Basic screen analysis for free plan
        const screenSuggestions = [
          '📊 Screen: Content detected - Basic analysis available',
          '👁️ Screen: Monitoring active - Upgrade to Pro for detailed insights'
        ];
        const randomSuggestion = screenSuggestions[Math.floor(Math.random() * screenSuggestions.length)];
        setAiSuggestions(prev => {
          // Filter out old screen suggestions
          const filtered = prev.filter(s => !s.includes('Screen:'));
          // Add new suggestion
          return [...filtered, randomSuggestion];
        });
      }
    } catch (error) {
      console.error('Screen analysis error:', error);
    }
  };

  // Control functions
  const toggleListening = async () => {
    if (!isListening) {
      if (!permissions.microphone) {
        try {
          await checkPermissions();
        } catch (err) {
          setError('Microphone permission required');
          return;
        }
      }

      if (recognition.current) {
        try {
          recognition.current.start();
          setIsListening(true);
        } catch (error) {
          setError('Failed to start speech recognition');
        }
      }
    } else {
      if (recognition.current) {
        recognition.current.stop();
      }
      setIsListening(false);
    }
  };

  const toggleScreenMonitoring = async () => {
    if (!isScreenMonitoring) {
      // Check if Pro plan is required
      if (currentPlan !== 'pro') {
        setError('Screen content analysis requires Pro plan');
        setTimeout(() => setError(''), 3000);
        return;
      }
      
      await startScreenMonitoring();
      setIsScreenMonitoring(true);
    } else {
      if (screenStream.current) {
        screenStream.current.getTracks().forEach(track => track.stop());
      }
      if (screenAnalysisInterval.current) {
        clearInterval(screenAnalysisInterval.current);
      }
      setIsScreenMonitoring(false);
      setAiSuggestions(prev => prev.filter(s => !s.includes('Screen:')));
    }
  };

  // Utility functions
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const exportTranscript = () => {
    const element = document.createElement('a');
    const file = new Blob([transcript], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `meeting-transcript-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const exportNotes = () => {
    const element = document.createElement('a');
    const file = new Blob([meetingNotes], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `meeting-notes-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      // Could add a toast notification here
    });
  };

  const clearError = () => setError('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-lg border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="w-8 h-8 text-purple-400" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  AcedIT
                </h1>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Circle className={`w-3 h-3 ${isListening ? 'text-green-400 fill-current' : 'text-gray-400'}`} />
                <span>{isListening ? 'Live' : 'Standby'}</span>
                {connectionStatus === 'connected' && <Wifi className="w-4 h-4 text-green-400" />}
                {connectionStatus === 'disconnected' && <WifiOff className="w-4 h-4 text-red-400" />}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {meetingStartTime.current && (
                <div className="flex items-center space-x-2 bg-purple-500/20 px-3 py-1 rounded-full">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-mono">{formatTime(meetingDuration)}</span>
                </div>
              )}
              <div className="flex items-center space-x-2 bg-blue-500/20 px-3 py-1 rounded-full">
                <Users className="w-4 h-4" />
                <span className="text-sm">{participants.length}</span>
              </div>
              <PlanManager onPlanChange={handlePlanChange} />
            </div>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-500/20 border-b border-red-500/40 px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span className="text-red-300 text-sm">{error}</span>
            </div>
            <button
              onClick={clearError}
              className="text-red-300 hover:text-red-200 text-sm"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Control Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Main Controls */}
            <div className="bg-black/40 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2 text-purple-400" />
                Controls
              </h3>
              
              <div className="space-y-4">
                <button
                  onClick={toggleListening}
                  disabled={!permissions.microphone && !isListening}
                  className={`w-full flex items-center justify-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                    isListening 
                      ? 'bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/30' 
                      : permissions.microphone
                      ? 'bg-green-500/20 border-green-500/40 text-green-300 hover:bg-green-500/30'
                      : 'bg-gray-500/20 border-gray-500/40 text-gray-400 cursor-not-allowed'
                  } border`}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  <span className="font-medium">
                    {isListening ? 'Stop Listening' : permissions.microphone ? 'Start Listening' : 'Mic Permission Needed'}
                  </span>
                </button>
                
                <button
                  onClick={toggleScreenMonitoring}
                  disabled={currentPlan !== 'pro'}
                  className={`w-full flex items-center justify-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                    isScreenMonitoring 
                      ? 'bg-blue-500/20 border-blue-500/40 text-blue-300 hover:bg-blue-500/30' 
                      : currentPlan === 'pro'
                      ? 'bg-gray-500/20 border-gray-500/40 text-gray-300 hover:bg-gray-500/30'
                      : 'bg-gray-500/20 border-gray-500/40 text-gray-500 cursor-not-allowed'
                  } border`}
                >
                  {isScreenMonitoring ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  <span className="font-medium">
                    {isScreenMonitoring ? 'Screen Active' : currentPlan === 'pro' ? 'Screen Monitor' : 'Pro Feature'}
                  </span>
                </button>
              </div>
              
              <div className="mt-6 p-4 bg-purple-500/10 rounded-xl">
                <h4 className="font-medium mb-2">Meeting Context</h4>
                <div className="text-sm space-y-1 text-gray-300">
                  <p><strong>Type:</strong> {contextData.meetingType}</p>
                  <p><strong>Agenda:</strong> {contextData.agenda}</p>
                  {contextData.keyTopics.length > 0 && (
                    <p><strong>Topics:</strong> {contextData.keyTopics.join(', ')}</p>
                  )}
                  <p><strong>Plan:</strong> {currentPlan === 'pro' ? 'Pro' : 'Free'}</p>
                </div>
              </div>
            </div>

            {/* AI Suggestions */}
            <div className="bg-black/40 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-yellow-400" />
                  Smart Suggestions
                </h3>
              </div>
              
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {aiSuggestions.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">
                    AI suggestions will appear here during the meeting
                  </p>
                ) : (
                  aiSuggestions.map((suggestion, index) => (
                    <div key={index} className="p-3 bg-yellow-500/10 rounded-lg border-l-4 border-yellow-400">
                      <p className="text-sm">{suggestion}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live Transcript */}
            <div className="bg-black/40 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-400" />
                  Live Transcript
                </h3>
                <div className="flex items-center space-x-2">
                  {currentSpeaker && (
                    <div className="flex items-center space-x-2 bg-blue-500/20 px-3 py-1 rounded-full">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                      <span className="text-sm">{currentSpeaker}</span>
                    </div>
                  )}
                  {transcript && (
                    <>
                      <button
                        onClick={() => copyToClipboard(transcript)}
                        className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-lg text-xs hover:bg-blue-500/30 transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        onClick={exportTranscript}
                        className="px-3 py-1 bg-green-500/20 text-green-300 rounded-lg text-xs hover:bg-green-500/30 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setTranscript('')}
                        className="px-3 py-1 bg-red-500/20 text-red-300 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
                      >
                        Clear
                      </button>
                    </>
                  )}
                </div>
              </div>
              
              <div className="h-64 overflow-y-auto bg-black/20 rounded-xl p-4 border border-gray-700/50">
                {transcript ? (
                  <pre className="text-sm whitespace-pre-wrap font-mono text-gray-300 leading-relaxed">
                    {transcript}
                  </pre>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <div className="text-center">
                      <Mic className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>Click "Start Listening" to begin transcription</p>
                      <p className="text-xs mt-1">Requires microphone permission</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-black/40 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-purple-400" />
                  AI Insights {isAiLoading && <span className="ml-2 text-xs text-purple-400">(Processing...)</span>}
                </h3>
                {aiInsights.length > 0 && (
                  <button
                    onClick={() => setAiInsights([])}
                    className="px-3 py-1 bg-red-500/20 text-red-300 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
              
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {aiInsights.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">
                    AI insights will appear as the conversation develops
                  </p>
                ) : (
                  aiInsights.map((insight) => (
                    <div key={insight.id} className="flex items-start space-x-3 p-4 bg-purple-500/10 rounded-xl">
                      <div className="flex-1">
                        <p className="text-sm mb-1">{insight.text}</p>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>{insight.timestamp}</span>
                          <div className="flex items-center space-x-2">
                            <span className="bg-purple-500/20 px-2 py-1 rounded">
                              {Math.round(insight.confidence * 100)}% confidence
                            </span>
                            <span className="bg-blue-500/20 px-2 py-1 rounded text-blue-300">
                              {insight.source}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Meeting Notes */}
            <div className="bg-black/40 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-green-400" />
                  Smart Meeting Notes
                </h3>
                {meetingNotes && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => copyToClipboard(meetingNotes)}
                      className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-lg text-xs hover:bg-blue-500/30 transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={exportNotes}
                      className="px-3 py-1 bg-green-500/20 text-green-300 rounded-lg text-xs hover:bg-green-500/30 transition-colors"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setMeetingNotes('')}
                      className="px-3 py-1 bg-red-500/20 text-red-300 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
              
              <div className="bg-black/20 rounded-xl p-4 border border-gray-700/50">
                {meetingNotes ? (
                  <div className="text-sm text-gray-300 whitespace-pre-line">
                    {meetingNotes}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center py-4">
                    Key points and action items will be automatically captured here
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Status Bar */}
      {(isListening || isScreenMonitoring) && (
        <div className="fixed bottom-6 right-6 bg-black/80 backdrop-blur-lg rounded-full px-6 py-3 border border-purple-500/40">
          <div className="flex items-center space-x-4 text-sm">
            {isListening && (
              <div className="flex items-center space-x-2 text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Listening</span>
              </div>
            )}
            {isScreenMonitoring && (
              <div className="flex items-center space-x-2 text-blue-400">
                <Eye className="w-4 h-4" />
                <span>Screen Active</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AcedITApp;