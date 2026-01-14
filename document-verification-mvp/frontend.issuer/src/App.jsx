import React, { useState } from 'react';
import UploadZone from './components/UploadZone';
import IssueForm from './components/IssueForm';
import SuccessView from './components/SuccessView';
import BatchUpload from './components/BatchUpload';

function App() {
  const [step, setStep] = useState('upload'); // upload, form, success, batch
  const [fileData, setFileData] = useState(null);
  const [issueResult, setIssueResult] = useState(null);
  const [batchMode, setBatchMode] = useState(false);

  const handleFileProcessed = (data) => {
    setFileData(data);
    setStep('form');
  };

  const handleIssueSuccess = (result) => {
    setIssueResult(result);
    setStep('success');
  };

  const handleReset = () => {
    setStep('upload');
    setFileData(null);
    setIssueResult(null);
    setBatchMode(false);
  };

  const toggleBatchMode = () => {
    setBatchMode(!batchMode);
    setStep(batchMode ? 'upload' : 'batch');
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-6xl">📜</span>
            <h1 className="text-4xl font-bold text-gray-800">
              Document Issuer Portal
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Issue blockchain-verified certificates and documents
          </p>
          <div className="mt-4 flex justify-center gap-4">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Blockchain Connected
            </span>
            <button
              onClick={toggleBatchMode}
              className="px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-medium hover:bg-purple-200 transition-colors"
            >
              {batchMode ? 'Single Mode' : 'Batch Mode'}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="animate-slide-up">
          {step === 'upload' && !batchMode && (
            <UploadZone onFileProcessed={handleFileProcessed} />
          )}

          {step === 'batch' && batchMode && (
            <BatchUpload onComplete={handleReset} />
          )}

          {step === 'form' && (
            <IssueForm
              fileData={fileData}
              onSuccess={handleIssueSuccess}
              onBack={() => setStep('upload')}
            />
          )}

          {step === 'success' && (
            <SuccessView
              result={issueResult}
              onReset={handleReset}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>🔒 Secured by blockchain technology</p>
          <p className="mt-2">
            
              href="http://localhost:5174"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:underline"
            >
              Open Verifier Portal →
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;