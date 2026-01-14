import express from 'express';
import { getDB } from '../db.js';
import { getContract } from '../indexer.js';

const router = express.Router();

// Verify a document by hash
router.post('/', async (req, res) => {
  const { documentHash } = req.body;
  
  if (!documentHash) {
    return res.status(400).json({ error: 'Missing documentHash' });
  }
  
  const db = getDB();
  
  try {
    // Check database first (faster)
    const stmt = db.prepare(`
      SELECT * FROM documents WHERE document_hash = ?
    `);
    
    const record = stmt.get(documentHash);
    
    if (record) {
      // Log verification event
      const verifyStmt = db.prepare(`
        INSERT INTO verification_events (document_hash, result)
        VALUES (?, ?)
      `);
      verifyStmt.run(documentHash, 'verified');
      
      res.json({
        verified: true,
        status: 'VERIFIED',
        record: {
          ...record,
          tags: record.tags ? JSON.parse(record.tags) : []
        }
      });
    } else {
      // Double-check on-chain (in case indexer missed it)
      const contract = getContract();
      if (contract) {
        const [exists, issuer, timestamp, metadataHash] = await contract.getDocument(documentHash);
        
        if (exists) {
          res.json({
            verified: true,
            status: 'VERIFIED',
            record: {
              document_hash: documentHash,
              issuer_address: issuer,
              timestamp: Number(timestamp),
              metadata_hash: metadataHash,
              note: 'Found on-chain but not yet indexed'
            }
          });
        } else {
          res.json({
            verified: false,
            status: 'NOT_VERIFIED',
            message: 'Document hash not found in registry'
          });
        }
      } else {
        res.json({
          verified: false,
          status: 'NOT_VERIFIED',
          message: 'Document hash not found in registry'
        });
      }
    }
  } catch (error) {
    console.error('Error verifying document:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// Get verification history for a document
router.get('/history/:hash', (req, res) => {
  const { hash } = req.params;
  const db = getDB();
  
  try {
    const stmt = db.prepare(`
      SELECT * FROM verification_events 
      WHERE document_hash = ?
      ORDER BY verified_at DESC
    `);
    
    const events = stmt.all(hash);
    
    res.json({ events });
  } catch (error) {
    console.error('Error fetching verification history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;