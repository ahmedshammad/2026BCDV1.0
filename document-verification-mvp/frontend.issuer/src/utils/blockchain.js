import { ethers } from 'ethers';

const BLOCKCHAIN_URL = import.meta.env.VITE_BLOCKCHAIN_URL || 'http://localhost:8545';

const CONTRACT_ABI = [
  "function getDocument(bytes32 _documentHash) external view returns (bool exists, address issuer, uint256 timestamp, bytes32 metadataHash)",
  "function verifyDocument(bytes32 _documentHash) external returns (bool exists, address issuer, uint256 timestamp, bytes32 metadataHash)"
];

let provider = null;
let contract = null;

export async function verifyDocumentOnChain(documentHash) {
  if (!provider) {
    provider = new ethers.JsonRpcProvider(BLOCKCHAIN_URL);
  }

  if (!contract) {
    const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
    contract = new ethers.Contract(contractAddress, CONTRACT_ABI, provider);
  }

  const [exists, issuer, timestamp, metadataHash] = await contract.getDocument(documentHash);
  
  return {
    exists,
    issuer,
    timestamp: Number(timestamp),
    metadataHash
  };
}