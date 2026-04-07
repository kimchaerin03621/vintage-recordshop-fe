import React, { useRef } from 'react';
import { Upload, Disc3 } from 'lucide-react';
import './UploadSection.css';

export default function UploadSection({ onUpload }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      onUpload(file);
    }
  };

  return (
    <div className="upload-section">
      <div className="upload-header">
        <Disc3 size={24} className="icon-gold" />
        <h2>Select Vinyl (MP3)</h2>
      </div>
      
      <div 
        className="upload-dropzone"
        onClick={() => fileInputRef.current.click()}
      >
        <Upload size={48} className="icon-gold" />
        <p>Drop a track here or click to browse crates</p>
        <input 
          type="file" 
          accept="audio/mp3, audio/wav, audio/mpeg" 
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
