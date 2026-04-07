import React from 'react';
import './RecordPlayer.css';

export default function RecordPlayer({ isPlaying, playbackRate, isScratching, onTogglePlay, hasAudio }) {
  // Base spinning speed modified by playbackRate.
  // If scratching, it spins faster or backwards relative to delta, but for CSS we can just tie animation state.
  const animationState = isPlaying && !isScratching ? 'running' : 'paused';
  
  return (
    <div className="turntable metallic-trim">
      <div className="turntable-controls">
        <button 
          className={`play-btn ${isPlaying ? 'active' : ''}`} 
          onClick={onTogglePlay}
          disabled={!hasAudio}
        >
          {isPlaying ? 'PAUSE' : 'PLAY'}
        </button>
        <div className="power-light metallic-trim" style={{ backgroundColor: hasAudio ? 'var(--color-red-light)' : 'var(--color-red-dark)' }}></div>
      </div>

      <div className="platter">
        <div 
          className="vinyl"
          style={{ 
            animationPlayState: animationState,
            transform: isScratching ? 'scale(1.02)' : 'scale(1)', // Slight bump when grabbed
            boxShadow: isScratching ? '0 0 20px var(--color-neon-pink)' : '0 5px 15px rgba(0,0,0,0.7)'
          }}
        >
          <div className="vinyl-groove"></div>
          <div className="vinyl-groove" style={{ inset: '30px' }}></div>
          <div className="vinyl-groove" style={{ inset: '60px' }}></div>
          <div className="vinyl-label">
            <span className="label-text">1988 Vol.1</span>
          </div>
          <div className="vinyl-hole"></div>
        </div>
      </div>
      
      <div className={`tonearm ${isPlaying ? 'engaged' : ''}`}>
        <div className="tonearm-base"></div>
        <div className="tonearm-rod"></div>
        <div className="tonearm-head"></div>
      </div>
    </div>
  );
}
