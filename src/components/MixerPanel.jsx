import React from 'react';
import './MixerPanel.css';

export default function MixerPanel({ pitchY, isScratching, scratchDelta }) {
  // pitchY is between 0 and 1, mapping to a slider.
  // 0 is bottom (slow), 1 is top (fast), 0.5 is normal speed.
  const sliderPercent = pitchY * 100;
  
  return (
    <div className="mixer-panel metallic-trim">
      <h3 className="mixer-title">MASTER MIXER</h3>
      
      <div className="mixer-controls">
        
        <div className="fader-section">
          <div className="fader-label">PITCH</div>
          <div className="fader-track">
            {/* The handle moves based on pitchY (0-1) */}
            <div 
              className="fader-handle knob-base" 
              style={{ bottom: `${sliderPercent}%` }}
            >
              <div className="fader-line"></div>
            </div>
            <div className="fader-ticks">
              <span>+</span>
              <span>0</span>
              <span>-</span>
            </div>
          </div>
        </div>

        <div className="status-section">
          <div className="status-box">
             <h4>HAND TRACKING</h4>
             <div className="status-indicators">
                <div className={`indicator ${isScratching ? 'active' : ''}`}>
                  <span className="light"></span> SCRATCH
                </div>
                <div className="indicator active">
                  <span className="light green"></span> PIN/PITCH
                </div>
             </div>
          </div>
          
          <div className="scratch-meter">
             <h4>SCRATCH FORCE</h4>
             <div className="meter-bg">
                <div 
                  className="meter-fill" 
                  style={{ 
                    width: `${Math.min(100, Math.abs(scratchDelta) * 5)}%`,
                    backgroundColor: isScratching ? 'var(--color-neon-pink)' : '#333'
                  }}
                ></div>
             </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
