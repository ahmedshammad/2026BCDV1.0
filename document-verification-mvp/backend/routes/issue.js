import express from 'express';
import { getDB } from '../db.js';

const router = express.Router();

// Update metadata for a document
router.post('/metadata', (req, res) => {
  const { documentHash, metadata } = req.body;
  
  if (!documentHash || !metadata) {
    return res.status(400).json({ error: 'Missing documentHash or metadata' });
  }
  
  const db = getDB();
  
  try {
    const stmt = db.prepare(`
      UPDATE documents 
      SET issuer_name = ?,
          certificate_title = ?,
          recipient_name = ?,
          issue_date = ?,
          tags = ?,
          file_name = ?,
          file_size = ?
      WHERE document_hash = ?
    `);
    
    stmt.run(
      metadata.issuerName || null,
      metadata.certificateTitle || null,
      metadata.recipientName || null,
      metadata.issueDate || null,
      metadata.tags ? JSON.stringify(metadata.tags) : null,
      metadata.fileName || null,
      metadata.fileSize || null,
      documentHash
    );
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating metadata:', error);
    res.status(500).json({ error: 'Failed to update metadata' });
  }
});

// Get latest issued documents
router.get('/recent', (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const db = getDB();
  
  try {
    const stmt = db.prepare(`
      SELECT * FROM documents 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);
    
    const documents = stmt.all(limit);
    
    res.json({
      documents: documents.map(doc => ({
        ...doc,
        tags: doc.tags ? JSON.parse(doc.tags) : []
      }))
    });
  } catch (error) {
    console.error('Error fetching recent documents:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

export default router;