import React, { useState, useRef } from 'react';
import { computeFileHash } from '../utils/hash';

function VerifyZone({ onVerify }) {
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
      await verifyFile(file);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      await verifyFile(file);
    }
  };

  const verifyFile = async (file) => {
    setIsProcessing(true);
    setProgress(0);

    try {
      // Compute hash
      const hash = await computeFileHash(file, (p) => setProgress(p));
      
      // Verify against blockchain
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentHash: hash })
      });

      const result = await response.json();
      
      onVerify({
        ...result,
        fileName: file.name,
        fileSize: file.size,
        hash
      });

    } catch (error) {
      console.error('Error verifying file:', error);
      onVerify({
        verified: false,
        status: 'ERROR',
        message: error.message,
        fileName: file.name,
        hash: null
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Upload Document to Verify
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
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Drop your document here to verify
            </h3>
            <p className="text-gray-500 mb-4">
              or click to browse
            </p>
            <p className="text-sm text-gray-400">
              We'll check if this document is registered on the blockchain
            </p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4 animate-pulse">⚡</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-4">
              Verifying Document...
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

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-green-50 rounded-lg border border-green-200 text-center">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-sm font-semibold text-green-800">VERIFIED</div>
          <div className="text-xs text-green-600 mt-1">Document is authentic</div>
        </div>
        <div className="p-4 bg-red-50 rounded-lg border border-red-200 text-center">
          <div className="text-3xl mb-2">❌</div>
          <div className="text-sm font-semibold text-red-800">NOT VERIFIED</div>
          <div className="text-xs text-red-600 mt-1">No match found</div>
        </div>
        <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200 text-center">
          <div className="text-3xl mb-2">⚠️</div>
          <div className="text-sm font-semibold text-yellow-800">TAMPERED</div>
          <div className="text-xs text-yellow-600 mt-1">Document modified</div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🔒</span>
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">How Verification Works</h4>
            <p className="text-sm text-blue-800">
              We compute the SHA-256 hash of your document and check if it matches
              any record on the blockchain. Your file never leaves your browser.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyZone;