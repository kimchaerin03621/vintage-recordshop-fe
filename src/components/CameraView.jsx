import React, { useRef, useEffect, useState } from 'react';
import useHandTracking from '../hooks/useHandTracking';
import './CameraView.css';

export default function CameraView({ onHandStateChange }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [hasCamera, setHasCamera] = useState(false);
  const { isReady } = useHandTracking(videoRef, canvasRef, onHandStateChange);

  // We will initialize MediaPipe here later.
  // For now, just turn on the webcam and prepare the PIP container.

  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasCamera(true);
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    setupCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
         videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="camera-view metallic-trim">
      <div className="camera-header">
        <span className="camera-title">TRACKING CAM</span>
        <span className={`camera-status ${hasCamera ? 'on' : 'off'}`}></span>
      </div>
      <div className="camera-container">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="webcam-feed"
          style={{ transform: 'scaleX(-1)' }} // Mirror view
        ></video>
        <canvas 
          ref={canvasRef} 
          className="overlay-canvas"
        ></canvas>
        {!hasCamera && <div className="camera-overlay-text">NO SIGNAL</div>}
      </div>
    </div>
  );
}
