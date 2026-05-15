'use client';
import React, { useState, useEffect, useRef } from 'react';

interface VoiceToTextProps {
  value: string;
  onChange: (value: string) => void;
}

export const VoiceToText: React.FC<VoiceToTextProps> = ({ value, onChange }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if browser supports Speech Recognition
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setIsSupported(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript + ' ';
          } else {
            interim += transcript;
          }
        }

        if (final) {
          onChange(value + final);
          setInterimTranscript('');
        } else {
          setInterimTranscript(interim);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        
        // Only show alert for critical errors
        if (event.error === 'not-allowed') {
          alert('Microphone access denied. Please allow microphone access to use voice input.');
          setIsListening(false);
        } else if (event.error === 'no-speech') {
          // User didn't speak, just restart
          console.log('No speech detected, continuing to listen...');
        } else {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        // Auto-restart if still supposed to be listening
        if (isListening && recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (error) {
            console.log('Recognition already started');
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [value, onChange]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        setIsListening(true);
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting recognition:', error);
        setIsListening(false);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      setIsListening(false);
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.log('Recognition already stopped');
      }
      setInterimTranscript('');
    }
  };

  const clearText = () => {
    onChange('');
    setInterimTranscript('');
  };

  return (
    <div className="space-y-4">
      {/* Voice Control Panel */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎤</span>
            <div>
              <h3 className="font-semibold text-gray-800">Voice Input</h3>
              <p className="text-xs text-gray-600">
                {isSupported
                  ? 'Click the microphone to start speaking'
                  : 'Voice input not supported in this browser'}
              </p>
            </div>
          </div>

          {isListening && (
            <div className="flex items-center gap-2 text-red-600 animate-pulse">
              <div className="w-3 h-3 bg-red-600 rounded-full"></div>
              <span className="text-sm font-semibold">Recording...</span>
            </div>
          )}
        </div>

        {isSupported && (
          <div className="flex gap-3">
            {!isListening ? (
              <button
                onClick={startListening}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-md hover:shadow-lg font-semibold flex items-center justify-center gap-2"
              >
                <span className="text-xl">🎤</span>
                <span>Start Speaking</span>
              </button>
            ) : (
              <button
                onClick={stopListening}
                className="flex-1 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all shadow-md hover:shadow-lg font-semibold flex items-center justify-center gap-2"
              >
                <span className="text-xl">⏹️</span>
                <span>Stop Recording</span>
              </button>
            )}

            <button
              onClick={clearText}
              disabled={!value && !interimTranscript}
              className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                !value && !interimTranscript
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <span>🗑️</span>
              <span>Clear</span>
            </button>
          </div>
        )}

        {!isSupported && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
            ⚠️ Voice input is not supported in your browser. Please use Chrome, Edge, or Safari.
          </div>
        )}
      </div>

      {/* Interim Transcript (what's being said right now) */}
      {interimTranscript && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-600 font-semibold mb-2">Listening...</p>
          <p className="text-gray-700 italic">{interimTranscript}</p>
        </div>
      )}

      {/* Text Editor */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-gray-700">
            Your Answer:
          </label>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Words: {value.trim().split(/\s+/).filter(Boolean).length}</span>
            <span>•</span>
            <span>Characters: {value.length}</span>
          </div>
        </div>

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your answer here or use voice input above..."
          className="w-full h-64 p-4 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none resize-none"
        />

        <div className="mt-2 flex items-start gap-2 text-xs text-gray-600 bg-purple-50 p-3 rounded-lg">
          <span className="text-purple-600">💡</span>
          <div>
            <p className="font-semibold text-purple-700 mb-1">Tips for voice input:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Speak clearly and at a moderate pace</li>
              <li>Say "comma" for , and "period" for .</li>
              <li>Say "new line" or "new paragraph" to add breaks</li>
              <li>You can edit the text manually after recording</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
