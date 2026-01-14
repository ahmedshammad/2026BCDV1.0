import React, { useState } from 'react';
import { registerDocument } from '../utils/blockchain';

function IssueForm({ fileData, onSuccess, onBack }) {
  const [formData, setFormData] = useState({
    issuerName: '',
    certificateTitle: '',
    recipientName: '',
    issueDate: new Date().toISOString().split('T')[0],
    tags: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Register on blockchain
      const result = await registerDocument(fileData.hash, formData);
      
      // Update metadata in backend
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/issue/metadata`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentHash: fileData.hash,
          metadata: {
            ...formData,
            fileName: fileData.fileName,
            fileSize: fileData.fileSize,
            tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
          }
        })
      });

      onSuccess({
        ...result,
        fileData,
        formData
      });
    } catch (error) {
      console.error('Error issuing document:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="card">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <span>←</span>
        <span>Back to Upload</span>
      </button>

      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Document Details
      </h2>

      {/* File Info Card */}
      <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>🔐</span>
          <span>Document Fingerprint</span>
        </h3>
        <div className="space-y-3 text-sm">
          <div>
            <span className="text-gray-600">File Name:</span>
            <span className="ml-2 font-mono text-gray-800">{fileData.fileName}</span>
          </div>
          <div>
            <span className="text-gray-600">File Size:</span>
            <span className="ml-2 font-mono text-gray-800">{formatFileSize(fileData.fileSize)}</span>
          </div>
          <div>
            <span className="text-gray-600">SHA-256 Hash:</span>
            <div className="mt-1 p-3 bg-white rounded border border-blue-200 font-mono text-xs break-all text-gray-800">
              {fileData.hash}
            </div>
          </div>
        </div>
      </div>

      {/* Issue Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Issuer Name / Organization *
          </label>
          <input
            type="text"
            name="issuerName"
            value={formData.issuerName}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., ABC University"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Certificate Title / Type *
          </label>
          <input
            type="text"
            name="certificateTitle"
            value={formData.certificateTitle}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., Bachelor of Science in Computer Science"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Recipient Name
          </label>
          <input
            type="text"
            name="recipientName"
            value={formData.recipientName}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., John Doe (optional)"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Issue Date
          </label>
          <input
            type="date"
            name="issueDate"
            value={formData.issueDate}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Tags
          </label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., degree, computer-science, 2024 (comma-separated)"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onBack}
            className="btn-secondary flex-1"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary flex-1 flex items-center justify-center gap-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin">⚙️</span>
                <span>Issuing on Blockchain...</span>
              </>
            ) : (
              <>
                <span>🔗</span>
                <span>Issue on Blockchain</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default IssueForm;