import { useState, useRef, useEffect } from 'react';
import './App.css';
import UploadSection from './components/UploadSection';
import RecordPlayer from './components/RecordPlayer';
import MixerPanel from './components/MixerPanel';
import CameraView from './components/CameraView';
import useDJAudio from './hooks/useDJAudio';

function App() {
  const audio = useDJAudio();
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0); // dB
  const [audioUrl, setAudioUrl] = useState(null);
  
  // Hand tracking state
  const [handState, setHandState] = useState({
    isScratching: false,
    scratchDeltaX: 0,
    pitchY: 0.5 // 0.0 to 1.0
  });

  const handleFileUpload = (file) => {
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setIsPlaying(false);
    audio.loadAudio(url);
  };

  const handleTogglePlay = async () => {
    if (isPlaying) {
      audio.stopAudio();
      setIsPlaying(false);
    } else {
      const success = await audio.playAudio();
      if (success) setIsPlaying(true);
    }
  };

  useEffect(() => {
    if (!audio.isLoaded || !isPlaying) return;

    // Mapping pitchY (0.0 top, 1.0 bottom) to playback rate (e.g., 1.5 to 0.5)
    // 0.5 pitchY = 1.0 rate
    const baseRate = 1.5 - handState.pitchY;

    if (handState.isScratching) {
      audio.seekDelta(handState.scratchDeltaX);
    } else {
      audio.setPlaybackRate(baseRate);
    }
  }, [handState, audio.isLoaded, audio.seekDelta, audio.setPlaybackRate, isPlaying]);

  return (
    <div className="dj-table wood-panel">
      
      {/* Header Area */}
      <h1 className="shop-title neon-text">Vintage Record Shop</h1>
      
      {/* Central Console Area */}
      <div className="console-area">
        <div className="left-deck">
           <UploadSection onUpload={handleFileUpload} />
           <RecordPlayer 
             isPlaying={isPlaying} 
             isScratching={handState.isScratching}
             onTogglePlay={handleTogglePlay}
             hasAudio={!!audioUrl && audio.isLoaded}
           />
        </div>

        <div className="right-mixer">
           <CameraView onHandStateChange={setHandState} />
           <MixerPanel 
             pitchY={handState.pitchY} 
             isScratching={handState.isScratching}
             scratchDelta={handState.scratchDeltaX}
           />
        </div>
      </div>
    </div>
  );
}

export default App;
