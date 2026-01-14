import { ethers } from 'ethers';
import { getDB } from './db.js';
import fs from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BLOCKCHAIN_URL = process.env.BLOCKCHAIN_URL || 'http://hardhat-node:8545';
const POLL_INTERVAL = 2000; // 2 seconds

let provider;
let contract;

export async function startIndexer() {
  // Wait for deployment info
  const deploymentPath = join(__dirname, 'deployments', 'deployment.json');
  
  let deployment;
  let attempts = 0;
  while (attempts < 30) {
    try {
      if (fs.existsSync(deploymentPath)) {
        deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
        break;
      }
    } catch (err) {
      // Keep waiting
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
    attempts++;
  }
  
  if (!deployment) {
    throw new Error('Could not find deployment info');
  }
  
  console.log('📄 Contract address:', deployment.contractAddress);
  
  // Connect to blockchain
  provider = new ethers.JsonRpcProvider(BLOCKCHAIN_URL);
  
  // Load contract ABI
  const artifactPath = join(__dirname, '../blockchain/artifacts/contracts/DocumentRegistry.sol/DocumentRegistry.json');
  let abi;
  
  attempts = 0;
  while (attempts < 30) {
    try {
      if (fs.existsSync(artifactPath)) {
        const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
        abi = artifact.abi;
        break;
      }
    } catch (err) {
      // Keep waiting
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
    attempts++;
  }
  
  contract = new ethers.Contract(deployment.contractAddress, abi, provider);
  
  // Listen for events
  contract.on('DocumentRegistered', async (documentHash, issuer, timestamp, metadataHash, recordId, event) => {
    try {
      await indexDocument({
        documentHash,
        issuer,
        timestamp: Number(timestamp),
        metadataHash,
        recordId: Number(recordId),
        txHash: event.log.transactionHash
      });
    } catch (error) {
      console.error('Error indexing document:', error);
    }
  });
  
  contract.on('DocumentVerified', async (documentHash, verifier, timestamp, event) => {
    try {
      await indexVerification({
        documentHash,
        verifier,
        timestamp: Number(timestamp),
        txHash: event.log.transactionHash
      });
    } catch (error) {
      console.error('Error indexing verification:', error);
    }
  });
  
  console.log('✅ Indexer listening for blockchain events');
}

async function indexDocument(data) {
  const db = getDB();
  
  try {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO documents (
        document_hash, metadata_hash, issuer_address, timestamp, tx_hash, record_id
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      data.documentHash,
      data.metadataHash,
      data.issuer,
      data.timestamp,
      data.txHash,
      data.recordId
    );
    
    if (result.changes > 0) {
      console.log(`📝 Indexed document: ${data.documentHash.slice(0, 10)}... (Record #${data.recordId})`);
    }
  } catch (error) {
    console.error('Database error indexing document:', error);
  }
}

async function indexVerification(data) {
  const db = getDB();
  
  try {
    const stmt = db.prepare(`
      INSERT INTO verification_events (document_hash, verifier_address, result)
      VALUES (?, ?, ?)
    `);
    
    stmt.run(data.documentHash, data.verifier, 'verified');
    console.log(`✓ Indexed verification: ${data.documentHash.slice(0, 10)}...`);
  } catch (error) {
    console.error('Database error indexing verification:', error);
  }
}

export function getContract() {
  return contract;
}

export function getProvider() {
  return provider;
}