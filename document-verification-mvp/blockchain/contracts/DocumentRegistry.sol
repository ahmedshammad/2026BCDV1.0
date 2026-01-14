// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DocumentRegistry
 * @dev Minimal, gas-optimized document hash registry
 */
contract DocumentRegistry {
    
    struct DocumentRecord {
        bytes32 documentHash;
        address issuer;
        uint256 timestamp;
        bytes32 metadataHash;
        bool exists;
    }
    
    // Hash => Record
    mapping(bytes32 => DocumentRecord) private records;
    
    // Counter for total documents
    uint256 public totalDocuments;
    
    // Events for indexing
    event DocumentRegistered(
        bytes32 indexed documentHash,
        address indexed issuer,
        uint256 timestamp,
        bytes32 metadataHash,
        uint256 recordId
    );
    
    event DocumentVerified(
        bytes32 indexed documentHash,
        address indexed verifier,
        uint256 timestamp
    );
    
    /**
     * @dev Register a new document hash
     * @param _documentHash SHA-256 hash of the document
     * @param _metadataHash Hash of metadata JSON
     */
    function registerDocument(
        bytes32 _documentHash,
        bytes32 _metadataHash
    ) external returns (uint256) {
        require(_documentHash != bytes32(0), "Invalid document hash");
        require(!records[_documentHash].exists, "Document already registered");
        
        records[_documentHash] = DocumentRecord({
            documentHash: _documentHash,
            issuer: msg.sender,
            timestamp: block.timestamp,
            metadataHash: _metadataHash,
            exists: true
        });
        
        totalDocuments++;
        
        emit DocumentRegistered(
            _documentHash,
            msg.sender,
            block.timestamp,
            _metadataHash,
            totalDocuments
        );
        
        return totalDocuments;
    }
    
    /**
     * @dev Verify a document exists and return its record
     * @param _documentHash SHA-256 hash to verify
     */
    function verifyDocument(bytes32 _documentHash) 
        external 
        returns (
            bool exists,
            address issuer,
            uint256 timestamp,
            bytes32 metadataHash
        ) 
    {
        DocumentRecord memory record = records[_documentHash];
        
        if (record.exists) {
            emit DocumentVerified(_documentHash, msg.sender, block.timestamp);
        }
        
        return (
            record.exists,
            record.issuer,
            record.timestamp,
            record.metadataHash
        );
    }
    
    /**
     * @dev Get document record (view only, no event)
     * @param _documentHash SHA-256 hash to query
     */
    function getDocument(bytes32 _documentHash)
        external
        view
        returns (
            bool exists,
            address issuer,
            uint256 timestamp,
            bytes32 metadataHash
        )
    {
        DocumentRecord memory record = records[_documentHash];
        return (
            record.exists,
            record.issuer,
            record.timestamp,
            record.metadataHash
        );
    }
}