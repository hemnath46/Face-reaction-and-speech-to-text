import React from 'react';
import EmotionDetector from './components/EmotionDetector';
import SpeechToText from './components/SpeechToText';
import './index.css';

function App() {
  return (
    <div className="app-container">
       <div className="header-span" style={{gridColumn: '1 / -1'}}>
           <h1>AI Assistant Dashboard</h1>
           <p style={{color: '#aaa', marginTop: '-30px', marginBottom: '30px', fontSize: '1.2rem'}}>Real-time emotion detection and voice transcription</p>
       </div>
       <EmotionDetector />
       <SpeechToText />
    </div>
  );
}

export default App;
