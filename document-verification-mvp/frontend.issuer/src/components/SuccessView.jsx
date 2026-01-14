import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { generateReceipt } from '../utils/receipt';

function SuccessView({ result, onReset }) {
  const qrCanvasRef = useRef(null);
  const verificationUrl = `http://localhost:5174?hash=${result.fileData.hash}`;

  useEffect(() => {
    if (qrCanvasRef.current) {
      QRCode.toCanvas(qrCanvasRef.current, verificationUrl, {
        width: 200,
        margin: 2,
        color: {
          dark: '#0369a1',
          light: '#ffffff'
        }
      });
    }
  }, [verificationUrl]);

  const handleDownloadReceipt = () => {
    generateReceipt(result, verificationUrl);
  };

  const handleCopyHash = () => {
    navigator.clipboard.writeText(result.fileData.hash);
    alert('Hash copied to clipboard!');
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(verificationUrl);
    alert('Verification URL copied to clipboard!');
  };

  const exportProof = () => {
    const proof = {
      documentHash: result.fileData.hash,
      fileName: result.fileData.fileName,
      issuer: result.formData.issuerName,
      certificateTitle: result.formData.certificateTitle,
      recipient: result.formData.recipientName,
      issueDate: result.formData.issueDate,
      transactionHash: result.txHash,
      recordId: result.recordId,
      timestamp: result.timestamp,
      verificationUrl
    };

    const blob = new Blob([JSON.stringify(proof, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proof-${result.recordId}.json`;
    a.click();
  };

  return (
    <div className="card">
      <div className="text-center mb-8">
        <div className="text-7xl mb-4 animate-bounce">✅</div>
        <h2 className="text-3xl font-bold text-green-600 mb-2">
          Successfully Issued!
        </h2>
        <p className="text-gray-600">
          Your document has been registered on the blockchain
        </p>
      </div>

      {/* Success Details */}
      <div className="space-y-6">
        {/* Transaction Info */}
        <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span>🔗</span>
            <span>Blockchain Record</span>
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Record ID:</span>
              <span className="font-mono font-bold text-green-700">#{result.recordId}</span>
            </div>
            <div>
              <span className="text-gray-600">Transaction Hash:</span>
              <div className="mt-1 p-2 bg-white rounded border border-green-200 font-mono text-xs break-all">
                {result.txHash}
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Timestamp:</span>
              <span className="font-mono text-gray-800">
                {new Date(result.timestamp * 1000).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Document Info */}
        <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-gray-800 mb-4">Document Information</h3>
          <div className="space-y-2 text-sm">
            <div><strong>Title:</strong> {result.formData.certificateTitle}</div>
            <div><strong>Issuer:</strong> {result.formData.issuerName}</div>
            {result.formData.recipientName && (
              <div><strong>Recipient:</strong> {result.formData.recipientName}</div>
            )}
            <div><strong>Issue Date:</strong> {result.formData.issueDate}</div>
          </div>
        </div>

        {/* QR Code */}
        <div className="p-6 bg-purple-50 rounded-lg border border-purple-200 text-center">
          <h3 className="font-semibold text-gray-800 mb-4">Verification QR Code</h3>
          <canvas ref={qrCanvasRef} className="mx-auto mb-4 bg-white p-4 rounded-lg shadow-md" />
          <p className="text-sm text-gray-600 mb-4">
            Scan to verify this document
          </p>
          <button
            onClick={handleCopyUrl}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            📋 Copy Verification URL
          </button>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={handleDownloadReceipt}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <span>📄</span>
            <span>Download Receipt (PDF)</span>
          </button>
          <button
            onClick={exportProof}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <span>💾</span>
            <span>Export Proof (JSON)</span>
          </button>
        </div>

        <button
          onClick={handleCopyHash}
          className="w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium"
        >
          📋 Copy Document Hash
        </button>

        <button
          onClick={onReset}
          className="w-full btn-primary mt-8"
        >
          Issue Another Document
        </button>
      </div>

      {/* Timeline */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>📅</span>
          <span>Audit Trail</span>
        </h3>
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div className="w-0.5 h-full bg-green-200"></div>
            </div>
            <div className="flex-1 pb-4">
              <div className="font-medium text-gray-800">Document Issued</div>
              <div className="text-sm text-gray-500">
                {new Date(result.timestamp * 1000).toLocaleString()}
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-800">Ready for Verification</div>
              <div className="text-sm text-gray-500">
                Anyone can now verify this document's authenticity
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SuccessView;