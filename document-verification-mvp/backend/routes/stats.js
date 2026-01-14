import express from 'express';
import { getDB } from '../db.js';

const router = express.Router();

// Get statistics
router.get('/', (req, res) => {
  const db = getDB();
  
  try {
    const totalDocs = db.prepare('SELECT COUNT(*) as count FROM documents').get();
    const totalVerifications = db.prepare('SELECT COUNT(*) as count FROM verification_events').get();
    
    const recentDocs = db.prepare(`
      SELECT * FROM documents 
      ORDER BY timestamp DESC 
      LIMIT 5
    `).all();
    
    const topIssuers = db.prepare(`
      SELECT 
        issuer_name,
        issuer_address,
        COUNT(*) as count 
      FROM documents 
      WHERE issuer_name IS NOT NULL
      GROUP BY issuer_address 
      ORDER BY count DESC 
      LIMIT 5
    `).all();
    
    const lastIssued = db.prepare(`
      SELECT timestamp FROM documents 
      ORDER BY timestamp DESC 
      LIMIT 1
    `).get();
    
    res.json({
      totalDocuments: totalDocs.count,
      totalVerifications: totalVerifications.count,
      recentDocuments: recentDocs.map(doc => ({
        ...doc,
        tags: doc.tags ? JSON.parse(doc.tags) : []
      })),
      topIssuers,
      lastIssuedTimestamp: lastIssued?.timestamp || null
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;