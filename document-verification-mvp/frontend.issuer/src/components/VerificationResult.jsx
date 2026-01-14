import React from 'react';
import VerificationBadge from './VerificationBadge';

function VerificationResult({ result, onReset }) {
  const isVerified = result.verified && result.status === 'VERIFIED';
  const isNotVerified = !result.verified && result.status === 'NOT_VERIFIED';
  const isError = result.status === 'ERROR';

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="card">
      {/* Status Header */}
      <div className="text-center mb-8">
        {isVerified && (
          <>
            <div className="text-7xl mb-4 animate-bounce">✅</div>
            <h2 className="text-3xl font-bold text-green-600 mb-2">
              Document Verified!
            </h2>
            <p className="text-gray-600">
              This document is authentic and registered on the blockchain
            </p>
          </>
        )}
        {isNotVerified && (
          <>
            <div className="text-7xl mb-4">❌</div>
            <h2 className="text-3xl font-bold text-red-600 mb-2">
              Not Verified
            </h2>
            <p className="text-gray-600">
              This document is not registered on the blockchain
            </p>
          </>
        )}
        {isError && (
          <>
            <div className="text-7xl mb-4">⚠️</div>
            <h2 className="text-3xl font-bold text-yellow-600 mb-2">
              Verification Error
            </h2>
            <p className="text-gray-600">
              {result.message || 'An error occurred during verification'}
            </p>
          </>
        )}
      </div>

      {/* Verification Badge */}
      <VerificationBadge status={result.status} />

      {/* File Information */}
      <div className="mt-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="font-semibold text-gray-800 mb-4">File Information</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">File Name:</span>
            <span className="font-mono text-gray-800">{result.fileName}</span>
          </div>
          {result.fileSize && (
            <div className="flex justify-between">
              <span className="text-gray-600">File Size:</span>
              <span className="font-mono text-gray-800">{formatFileSize(result.fileSize)}</span>
            </div>
          )}
          {result.hash && (
            <div>
              <span className="text-gray-600">Document Hash:</span>
              <div className="mt-1 p-3 bg-white rounded border border-gray-300 font-mono text-xs break-all">
                {result.hash}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Blockchain Record (if verified) */}
      {isVerified && result.record && (
        <div className="mt-6 space-y-6">
          <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span>🔗</span>
              <span>Blockchain Record</span>
            </h3>
            <div className="space-y-3 text-sm">
              {result.record.record_id && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Record ID:</span>
                  <span className="font-mono font-bold text-green-700">
                    #{result.record.record_id}
                  </span>
                </div>
              )}
              {result.record.tx_hash && (
                <div>
                  <span className="text-gray-600">Transaction Hash:</span>
                  <div className="mt-1 p-2 bg-white rounded border border-green-200 font-mono text-xs break-all">
                    {result.record.tx_hash}
                  </div>
                </div>
              )}
              {result.record.timestamp && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Registered:</span>
                  <span className="font-mono text-gray-800">
                    {new Date(result.record.timestamp * 1000).toLocaleString()}
                  </span>
                </div>
              )}
              {result.record.issuer_address && (
                <div>
                  <span className="text-gray-600">Issuer Address:</span>
                  <div className="mt-1 p-2 bg-white rounded border border-green-200 font-mono text-xs break-all">
                    {result.record.issuer_address}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Document Metadata */}
          {(result.record.issuer_name || result.record.certificate_title) && (
            <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-gray-800 mb-4">Certificate Details</h3>
              <div className="space-y-2 text-sm">
                {result.record.certificate_title && (
                  <div>
                    <strong>Title:</strong> {result.record.certificate_title}
                  </div>
                )}
                {result.record.issuer_name && (
                  <div>
                    <strong>Issuer:</strong> {result.record.issuer_name}
                  </div>
                )}
                {result.record.recipient_name && (
                  <div>
                    <strong>Recipient:</strong> {result.record.recipient_name}
                  </div>
                )}
                {result.record.issue_date && (
                  <div>
                    <strong>Issue Date:</strong> {result.record.issue_date}
                  </div>
                )}
                {result.record.tags && (
                  <div>
                    <strong>Tags:</strong>{' '}
                    {JSON.parse(result.record.tags).map((tag, i) => (
                      <span
                        key={i}
                        className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs mr-1"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Confidence Explanation */}
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🎯</span>
              <div>
                <h4 className="font-semibold text-purple-900 mb-1">Verification Details</h4>
                <p className="text-sm text-purple-800">
                  <strong>Hash Match:</strong> Exact ✓<br />
                  The SHA-256 hash of your uploaded document perfectly matches the hash
                  stored on the blockchain. This document is authentic and has not been
                  modified since registration.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Not Verified Info */}
      {isNotVerified && (
        <div className="mt-6 p-6 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-start gap-3">
            <span className="text-2xl">ℹ️</span>
            <div>
              <h4 className="font-semibold text-red-900 mb-1">What This Means</h4>
              <p className="text-sm text-red-800">
                This document's hash was not found in the blockchain registry. This could mean:
              </p>
              <ul className="text-sm text-red-800 mt-2 ml-4 list-disc space-y-1">
                <li>The document was never registered</li>
                <li>The document has been modified after registration</li>
                <li>This is a fraudulent copy</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-8 flex gap-4">
        <button
          onClick={onReset}
          className="btn-primary flex-1"
        >
          Verify Another Document
        </button>
        {isVerified && (
          <button
            onClick={() => window.print()}
            className="btn-secondary"
          >
            🖨️ Print Result
          </button>
        )}
      </div>
    </div>
  );
}

export default VerificationResult;