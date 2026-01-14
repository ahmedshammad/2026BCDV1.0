const fs = require('fs');
const path = require('path');
const { ethers } = require('hardhat');

async function main() {
  console.log("🌱 Seeding sample documents...");

  // Load deployment info
  const deploymentPath = path.join(__dirname, '../deployments/deployment.json');
  const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));

  const DocumentRegistry = await ethers.getContractFactory("DocumentRegistry");
  const registry = DocumentRegistry.attach(deployment.contractAddress);

  const [signer] = await ethers.getSigners();

  // Sample documents
  const sampleDocs = [
    {
      name: "University Degree - Computer Science",
      hash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
      metadata: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
    },
    {
      name: "Professional Certificate - Project Management",
      hash: "0x2345678901bcdef02345678901bcdef02345678901bcdef02345678901bcdef0",
      metadata: "0xbcdef02345678901bcdef02345678901bcdef02345678901bcdef02345678901"
    },
    {
      name: "Birth Certificate - Official Document",
      hash: "0x3456789012cdef013456789012cdef013456789012cdef013456789012cdef01",
      metadata: "0xcdef013456789012cdef013456789012cdef013456789012cdef013456789012"
    }
  ];

  for (const doc of sampleDocs) {
    try {
      const tx = await registry.registerDocument(doc.hash, doc.metadata);
      await tx.wait();
      console.log(`✅ Registered: ${doc.name}`);
    } catch (error) {
      console.log(`⚠️  Skipped ${doc.name} (may already exist)`);
    }
  }

  const total = await registry.totalDocuments();
  console.log(`\n📊 Total documents registered: ${total}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });