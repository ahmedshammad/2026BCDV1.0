import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import { initDatabase, getDB } from './db.js';
import { startIndexer } from './indexer.js';
import issueRoutes from './routes/issue.js';
import verifyRoutes from './routes/verify.js';
import statsRoutes from './routes/stats.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Ensure storage directory exists
const storageDir = join(__dirname, 'storage');
if (!fs.existsSync(storageDir)) {
  fs.mkdirSync(storageDir, { recursive: true });
}

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, storageDir);
  },
  filename: (req, file, cb) => {
    // Will be renamed after hash computation
    cb(null, `temp-${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Make upload available to routes
app.locals.upload = upload;

// Routes
app.use('/api/issue', issueRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  const db = getDB();
  const stats = db.prepare('SELECT COUNT(*) as count FROM documents').get();
  
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    documentsIndexed: stats.count
  });
});

// Initialize and start
async function start() {
  try {
    console.log('🔧 Initializing database...');
    initDatabase();
    
    console.log('🎧 Starting blockchain indexer...');
    await startIndexer();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`✅ Backend running on http://0.0.0.0:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start backend:', error);
    process.exit(1);
  }
}

start();