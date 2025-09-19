// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title WipeCertificate
 * @dev Smart contract for storing secure data wipe certificates
 * @notice This contract stores certificate hashes on blockchain for verification
 * 
 * SIH25070 - Secure Data Wiping for Trustworthy IT Asset Recycling
 */
contract WipeCertificate {
    
    // Events
    event CertificateStored(string indexed certificateHash, address indexed issuer, uint256 timestamp);
    event CertificateVerified(string indexed certificateHash, address indexed verifier, uint256 timestamp);
    
    // Struct to store certificate details
    struct Certificate {
        string hash;           // Certificate hash
        address issuer;        // Who issued the certificate
        uint256 timestamp;     // When it was stored
        bool exists;           // Whether certificate exists
        uint256 verifications; // Number of times verified
    }
    
    // Mapping from certificate hash to certificate details
    mapping(string => Certificate) public certificates;
    
    // Array to store all certificate hashes (for enumeration)
    string[] public certificateHashes;
    
    // Mapping to track issuer statistics
    mapping(address => uint256) public issuerCertificateCount;
    
    // Contract owner (for potential upgrades)
    address public owner;
    
    // Total certificates stored
    uint256 public totalCertificates;
    
    constructor() {
        owner = msg.sender;
        totalCertificates = 0;
    }
    
    /**
     * @dev Store a new certificate hash on blockchain
     * @param certificateHash The SHA-256 hash of the certificate
     */
    function storeCertificate(string memory certificateHash) public {
        require(bytes(certificateHash).length > 0, "Certificate hash cannot be empty");
        require(!certificates[certificateHash].exists, "Certificate already exists");
        
        // Store certificate details
        certificates[certificateHash] = Certificate({
            hash: certificateHash,
            issuer: msg.sender,
            timestamp: block.timestamp,
            exists: true,
            verifications: 0
        });
        
        // Add to certificate list
        certificateHashes.push(certificateHash);
        
        // Update statistics
        issuerCertificateCount[msg.sender]++;
        totalCertificates++;
        
        // Emit event
        emit CertificateStored(certificateHash, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Verify if a certificate exists on blockchain
     * @param certificateHash The certificate hash to verify
     * @return exists Whether the certificate exists
     * @return issuer Who issued the certificate
     * @return timestamp When it was stored
     */
    function verifyCertificate(string memory certificateHash) 
        public 
        returns (bool exists, address issuer, uint256 timestamp) 
    {
        Certificate storage cert = certificates[certificateHash];
        
        if (cert.exists) {
            // Increment verification count
            cert.verifications++;
            
            // Emit verification event
            emit CertificateVerified(certificateHash, msg.sender, block.timestamp);
            
            return (true, cert.issuer, cert.timestamp);
        }
        
        return (false, address(0), 0);
    }
    
    /**
     * @dev Get certificate details (view function - no gas cost)
     * @param certificateHash The certificate hash to query
     * @return exists Whether certificate exists
     * @return issuer Who issued the certificate  
     * @return timestamp When it was stored
     * @return verifications Number of times verified
     */
    function getCertificateDetails(string memory certificateHash)
        public
        view
        returns (bool exists, address issuer, uint256 timestamp, uint256 verifications)
    {
        Certificate memory cert = certificates[certificateHash];
        return (cert.exists, cert.issuer, cert.timestamp, cert.verifications);
    }
    
    /**
     * @dev Get total number of certificates stored
     * @return Total certificate count
     */
    function getTotalCertificates() public view returns (uint256) {
        return totalCertificates;
    }
    
    /**
     * @dev Get certificate hash by index
     * @param index The index to query
     * @return Certificate hash at index
     */
    function getCertificateByIndex(uint256 index) public view returns (string memory) {
        require(index < certificateHashes.length, "Index out of bounds");
        return certificateHashes[index];
    }
    
    /**
     * @dev Get number of certificates issued by an address
     * @param issuer The issuer address
     * @return Number of certificates issued
     */
    function getIssuerCertificateCount(address issuer) public view returns (uint256) {
        return issuerCertificateCount[issuer];
    }
    
    /**
     * @dev Batch verify multiple certificates (gas efficient)
     * @param certificateHashes Array of certificate hashes to verify
     * @return results Array of verification results
     */
    function batchVerifyCertificates(string[] memory certificateHashes) 
        public 
        view 
        returns (bool[] memory results) 
    {
        results = new bool[](certificateHashes.length);
        
        for (uint256 i = 0; i < certificateHashes.length; i++) {
            results[i] = certificates[certificateHashes[i]].exists;
        }
        
        return results;
    }
    
    /**
     * @dev Emergency function to pause contract (owner only)
     * @notice This is for emergency situations only
     */
    bool public paused = false;
    
    modifier whenNotPaused() {
        require(!paused, "Contract is paused");
        _;
    }
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    function pause() public onlyOwner {
        paused = true;
    }
    
    function unpause() public onlyOwner {
        paused = false;
    }
    
    /**
     * @dev Transfer ownership (for contract upgrades)
     * @param newOwner New owner address
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "New owner cannot be zero address");
        owner = newOwner;
    }
}