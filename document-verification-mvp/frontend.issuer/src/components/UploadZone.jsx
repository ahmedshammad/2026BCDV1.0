import React, { useState, useRef } from 'react';
import { computeFileHash } from '../utils/hash';

function UploadZone({ onFileProcessed }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      await processFile(file);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      await processFile(file);
    }
  };

  const processFile = async (file) => {
    setIsProcessing(true);
    setProgress(0);

    try {
      // Compute hash with progress
      const hash = await computeFileHash(file, (p) => setProgress(p));
      
      // Extract metadata
      const fileData = {
        file,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        hash,
        timestamp: new Date().toISOString()
      };

      setProgress(100);
      
      // Small delay to show 100% completion
      setTimeout(() => {
        onFileProcessed(fileData);
      }, 500);
      
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Error processing file. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Upload Document
      </h2>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
        className={`
          border-3 border-dashed rounded-xl p-12 text-center cursor-pointer
          transition-all duration-300
          ${isDragging 
            ? 'border-primary-500 bg-primary-50 scale-105' 
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }
          ${isProcessing ? 'pointer-events-none opacity-75' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.docx"
          onChange={handleFileSelect}
          disabled={isProcessing}
        />

        {!isProcessing ? (
          <>
            <div className="text-6xl mb-4">📁</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Drop your document here
            </h3>
            <p className="text-gray-500 mb-4">
              or click to browse
            </p>
            <p className="text-sm text-gray-400">
              Supports: PDF, JPG, PNG, DOCX (max 50MB)
            </p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4 animate-pulse">⚡</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-4">
              Computing Document Hash...
            </h3>
            <div className="max-w-md mx-auto">
              <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-primary-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-2">{progress}%</p>
            </div>
          </>
        )}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl">💡</span>
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">Privacy First</h4>
            <p className="text-sm text-blue-800">
              Only the document hash is stored on the blockchain. Your original file
              remains private and is processed entirely in your browser.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadZone;