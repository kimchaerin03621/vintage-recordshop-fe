import { useState, useRef, useEffect, useCallback } from 'react';
import { FilesetResolver, HandLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';

export default function useHandTracking(videoRef, canvasRef, onHandStateChange) {
  const [isReady, setIsReady] = useState(false);
  const handLandmarkerRef = useRef(null);
  const animationRef = useRef(null);
  
  // State refs specific to gestures to avoid dependency loops in loops
  const lastXRef = useRef(0);
  const isScratchingRef = useRef(false);

  useEffect(() => {
    const initializeMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        handLandmarkerRef.current = landmarker;
        setIsReady(true);
      } catch (err) {
        console.error("Error initializing MediaPipe:", err);
      }
    };

    initializeMediaPipe();

    return () => {
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const detectHands = useCallback(async () => {
    if (!handLandmarkerRef.current || !videoRef.current || !canvasRef.current || videoRef.current.readyState !== 4) {
      animationRef.current = requestAnimationFrame(detectHands);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const startTimeMs = performance.now();
    const results = handLandmarkerRef.current.detectForVideo(video, startTimeMs);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let currentScratch = false;
    let deltaX = 0;
    let pitchY = 0.5;

    if (results.landmarks && results.landmarks.length > 0) {
      const drawingUtils = new DrawingUtils(ctx);
      
      results.landmarks.forEach((landmarks, index) => {
        const handedness = results.handedness[index][0].categoryName; // "Left" or "Right"
        
        drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, { color: handedness === 'Left' ? '#00f3ff' : '#ff00ea', lineWidth: 2 });
        drawingUtils.drawLandmarks(landmarks, { color: '#d4af37', lineWidth: 1, radius: 2 });

        // Calculate gesture
        // Simple closed fist logic: distance between tip of index (8) and middle (12) to wrist (0)
        const tip8 = landmarks[8];
        const tip12 = landmarks[12];
        const wrist = landmarks[0];
        const base8 = landmarks[5];
        
        // Very rudimentary grab check: tip Y is lower than base Y, meaning fingers curled towards palm
        const isGrabbing = tip8.y > base8.y; 

        // Let's say Dominant hand (Right on screen, which might be "Left" in mirror) is scratch, other is Pitch
        // For simplicity: Hand 0 is Scratch if grabbing, Hand 1 is Pitch
        
        if (index === 0) {
           if (isGrabbing) {
             currentScratch = true;
             // Calculate horizontal movement
             deltaX = (tip8.x - lastXRef.current);
           }
           lastXRef.current = tip8.x;
        } else if (index === 1) {
           // Pitch mapping: y goes 0 to 1 (top to bottom). We want it mapped where 0 Y = High Pitch, 1 Y = Low pitch
           pitchY = tip12.y;
        }
      });
    }

    isScratchingRef.current = currentScratch;
    
    // Prevent infinite loops by only updating if values actually changed
    onHandStateChange(prev => {
      // If we don't have previous state structure yet, return new
      if (!prev) return { isScratching: currentScratch, scratchDeltaX: deltaX, pitchY: pitchY };
      
      // If none of the values changed, return the exact same object reference to bail out of React renders
      if (prev.isScratching === currentScratch && prev.scratchDeltaX === deltaX && prev.pitchY === pitchY) {
        return prev;
      }
      
      return {
        isScratching: currentScratch,
        scratchDeltaX: deltaX,
        pitchY: pitchY
      };
    });

    animationRef.current = requestAnimationFrame(detectHands);
  }, [onHandStateChange, videoRef, canvasRef]);

  useEffect(() => {
    if (isReady) {
      detectHands();
    }
  }, [isReady, detectHands]);

  return { isReady };
}
