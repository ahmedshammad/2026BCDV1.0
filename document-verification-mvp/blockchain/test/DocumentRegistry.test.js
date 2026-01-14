const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DocumentRegistry", function () {
  let registry;
  let owner;
  let addr1;

  const sampleHash = "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";
  const sampleMetadata = "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const DocumentRegistry = await ethers.getContractFactory("DocumentRegistry");
    registry = await DocumentRegistry.deploy();
  });

  describe("Document Registration", function () {
    it("Should register a new document", async function () {
      const tx = await registry.registerDocument(sampleHash, sampleMetadata);
      await tx.wait();

      const [exists, issuer, timestamp, metadataHash] = await registry.getDocument(sampleHash);
      
      expect(exists).to.be.true;
      expect(issuer).to.equal(owner.address);
      expect(metadataHash).to.equal(sampleMetadata);
    });

    it("Should emit DocumentRegistered event", async function () {
      await expect(registry.registerDocument(sampleHash, sampleMetadata))
        .to.emit(registry, "DocumentRegistered")
        .withArgs(sampleHash, owner.address, await getLatestTimestamp(), sampleMetadata, 1);
    });

    it("Should prevent duplicate registration", async function () {
      await registry.registerDocument(sampleHash, sampleMetadata);
      
      await expect(
        registry.registerDocument(sampleHash, sampleMetadata)
      ).to.be.revertedWith("Document already registered");
    });

    it("Should increment total documents counter", async function () {
      expect(await registry.totalDocuments()).to.equal(0);
      
      await registry.registerDocument(sampleHash, sampleMetadata);
      expect(await registry.totalDocuments()).to.equal(1);
    });
  });

  describe("Document Verification", function () {
    beforeEach(async function () {
      await registry.registerDocument(sampleHash, sampleMetadata);
    });

    it("Should verify existing document", async function () {
      const tx = await registry.verifyDocument(sampleHash);
      await tx.wait();

      const [exists, issuer, timestamp, metadataHash] = await registry.getDocument(sampleHash);
      expect(exists).to.be.true;
    });

    it("Should emit DocumentVerified event", async function () {
      await expect(registry.verifyDocument(sampleHash))
        .to.emit(registry, "DocumentVerified");
    });

    it("Should return false for non-existent document", async function () {
      const fakeHash = "0x0000000000000000000000000000000000000000000000000000000000000000";
      const [exists] = await registry.getDocument(fakeHash);
      expect(exists).to.be.false;
    });
  });

  async function getLatestTimestamp() {
    const block = await ethers.provider.getBlock('latest');
    return block.timestamp + 1;
  }
});