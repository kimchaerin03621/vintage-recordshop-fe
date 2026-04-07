import { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export default function useDJAudio() {
  const [isLoaded, setIsLoaded] = useState(false);
  const playerRef = useRef(null);
  const pitchShiftRef = useRef(null);

  useEffect(() => {
    // We create a pitchShift so we can adjust it independently from playbackRate,
    // though for a turntable effect, playbackRate actually changes the pitch as well.
    // For authenticity, we just change playbackRate.
    playerRef.current = new Tone.Player().toDestination();
    playerRef.current.loop = false;

    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
      }
    };
  }, []);

  const loadAudio = useCallback(async (url) => {
    setIsLoaded(false);
    if (playerRef.current.state === 'started') {
      playerRef.current.stop();
    }
    
    // Load the buffer
    await playerRef.current.load(url);
    setIsLoaded(true);
  }, []);

  const playAudio = useCallback(async () => {
    await Tone.start(); // Ensure context is started
    if (playerRef.current && isLoaded && playerRef.current.state !== 'started') {
      playerRef.current.start();
      return true;
    }
    return false;
  }, [isLoaded]);

  const stopAudio = useCallback(() => {
    if (playerRef.current && playerRef.current.state === 'started') {
      playerRef.current.stop();
    }
  }, []);

  const setPlaybackRate = useCallback((rate) => {
    if (playerRef.current) {
      // playbackRate is a simple number property on Tone.Player, not a AudioParam with rampTo
      playerRef.current.playbackRate = Math.max(0.01, rate);
    }
  }, []);

  const seekDelta = useCallback((deltaSec) => {
    if (playerRef.current && playerRef.current.state === 'started') {
      const currentRate = playerRef.current.playbackRate;
      const targetRate = 1 + (deltaSec * 10);
      playerRef.current.playbackRate = Math.max(0.01, targetRate);
      
      setTimeout(() => {
        if (playerRef.current) playerRef.current.playbackRate = 1; /* Reset towards normal rather than zero */
      }, 50);
    }
  }, []);

  return {
    isLoaded,
    loadAudio,
    playAudio,
    stopAudio,
    setPlaybackRate,
    seekDelta
  };
}
