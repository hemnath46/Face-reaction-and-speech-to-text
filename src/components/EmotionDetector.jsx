import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

const EMOJI_MAP = {
  happy: '😄',
  sad: '😢',
  angry: '😠',
  fearful: '😨',
  disgusted: '🤢',
  surprised: '😲',
  neutral: '😐'
};

export default function EmotionDetector() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [emotion, setEmotion] = useState('neutral');
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error("Error loading models", err);
        setError("Failed to load emotion models. Please refresh to try again.");
      }
    };
    loadModels();
  }, []);

  const startVideo = () => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        let video = videoRef.current;
        if (video) {
          video.srcObject = stream;
        }
      })
      .catch((err) => {
        console.error("error:", err);
        setError("Microphone/Camera permission denied. Please allow it.");
      });
  };

  const handleVideoOnPlay = () => {
    if (!modelsLoaded) return;
    
    setTimeout(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas) return;

      const displaySize = { width: video.videoWidth || 640, height: video.videoHeight || 480 };
      faceapi.matchDimensions(canvas, displaySize);

      setInterval(async () => {
        try {
          const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
                                          .withFaceExpressions();
                                          
          if (detections) {
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            faceapi.draw.drawDetections(canvas, resizedDetections);
            
            const expressions = detections.expressions;
            const maxEmotion = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
            setEmotion(maxEmotion);
          }
        } catch (e) {
            // Can fail if video is paused/closed
        }
      }, 300);
    }, 1000);
  };

  useEffect(() => {
      if (modelsLoaded) {
          startVideo();
      }
  }, [modelsLoaded]);

  return (
    <div className="glass-panel">
      <h2>Face Detective 🕵️‍♂️</h2>
      {error && <p style={{color: '#ff4444'}}>{error}</p>}
      {!modelsLoaded && !error ? (
        <p>Loading AI models (this might take a second)...</p>
      ) : (
        <div className="video-container">
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            onPlay={handleVideoOnPlay}
            playsInline
          />
          <canvas ref={canvasRef} />
          <div className="emotion-overlay">
            <span className="emotion-emoji">{EMOJI_MAP[emotion] || '😐'}</span>
            <span className="emotion-text">{emotion}</span>
          </div>
        </div>
      )}
    </div>
  );
}
