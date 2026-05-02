import React, { useState, useEffect, useRef } from 'react';

export default function SpeechToText() {
  const [isListening, setIsListening] = useState(false);
  const [text, setText] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
             finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        
        if (finalTranscript) {
          setText(prev => prev + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        if (event.error !== 'no-speech') {
             setIsListening(false);
        }
      };
      
      recognitionRef.current.onend = () => {
         // Auto restart if still supposed to be listening
         if (isListening && recognitionRef.current) {
             try {
                recognitionRef.current.start();
             } catch(e) {}
         }
      }
    } else {
      console.warn("Speech Recognition API not supported in this browser.");
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    }
  }, [isListening]);

  useEffect(() => {
      if(!recognitionRef.current) return;
      
      if(isListening) {
         try {
             recognitionRef.current.start();
         } catch(e) {}
      } else {
         recognitionRef.current.stop();
      }
  }, [isListening]);

  const toggleListening = () => {
    setIsListening(prev => !prev);
  };

  return (
    <div className="glass-panel">
      <h2>Speech-to-Text 🎤</h2>
      <textarea 
        className="speech-textarea" 
        value={text} 
        onChange={(e) => setText(e.target.value)}
        placeholder="Click 'Start Listening' and speak to watch it type automatically..."
      />
      <button 
        className={`btn ${isListening ? 'listening' : ''}`} 
        onClick={toggleListening}
      >
        {isListening ? (
          <>
             <span className="icon">🎙️</span> Listening... Stop
          </>
        ) : (
          <>
             <span className="icon">🎤</span> Start Listening
          </>
        )}
      </button>
    </div>
  );
}
