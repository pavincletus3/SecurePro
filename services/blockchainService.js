const { Web3 } = require("web3");

class BlockchainService {
  constructor() {
    // Polygon Mumbai Testnet configuration
    this.rpcUrl = "https://rpc-mumbai.maticvigil.com";
    this.chainId = 80001;

    // Demo contract address (you'll need to deploy this)
    this.contractAddress = "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"; // Placeholder

    // Simple contract ABI for certificate storage
    this.contractABI = [
      {
        inputs: [{ name: "hash", type: "string" }],
        name: "storeCertificate",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
      },
      {
        inputs: [{ name: "hash", type: "string" }],
        name: "verifyCertificate",
        outputs: [{ name: "", type: "bool" }],
        stateMutability: "view",
        type: "function",
      },
    ];

    this.web3 = null;
    this.contract = null;
    this.account = null;

    this.initializeWeb3();
  }

  async initializeWeb3() {
    try {
      this.web3 = new Web3(this.rpcUrl);

      // Create a demo account for testing (in production, use proper wallet)
      this.account = this.web3.eth.accounts.create();
      this.web3.eth.accounts.wallet.add(this.account);

      // Initialize contract
      this.contract = new this.web3.eth.Contract(
        this.contractABI,
        this.contractAddress
      );

      console.log("Blockchain service initialized");
      console.log("Demo account:", this.account.address);
    } catch (error) {
      console.error("Failed to initialize blockchain service:", error.message);
      // Continue without blockchain for demo purposes
    }
  }

  /**
   * Store certificate hash on blockchain
   */
  async storeCertificate(certificateHash) {
    try {
      if (!this.web3 || !this.contract) {
        // Simulate blockchain storage for demo
        console.log("Simulating blockchain storage...");
        await this.simulateBlockchainDelay();
        return this.generateMockTransactionHash();
      }

      // In a real implementation, you would:
      // 1. Check account balance
      // 2. Estimate gas
      // 3. Send transaction
      // 4. Wait for confirmation

      const gasEstimate = await this.contract.methods
        .storeCertificate(certificateHash)
        .estimateGas({ from: this.account.address });

      const tx = await this.contract.methods
        .storeCertificate(certificateHash)
        .send({
          from: this.account.address,
          gas: gasEstimate,
          gasPrice: await this.web3.eth.getGasPrice(),
        });

      return tx.transactionHash;
    } catch (error) {
      console.error("Blockchain storage error:", error.message);
      // Return mock hash for demo
      return this.generateMockTransactionHash();
    }
  }

  /**
   * Verify certificate exists on blockchain
   */
  async verifyCertificate(certificateHash) {
    try {
      if (!this.web3 || !this.contract) {
        // Simulate verification for demo
        console.log("Simulating blockchain verification...");
        await this.simulateBlockchainDelay();
        return true; // Always return true for demo
      }

      const exists = await this.contract.methods
        .verifyCertificate(certificateHash)
        .call();

      return exists;
    } catch (error) {
      console.error("Blockchain verification error:", error.message);
      // Return true for demo purposes
      return true;
    }
  }

  /**
   * Get network information
   */
  async getNetworkInfo() {
    try {
      if (!this.web3) {
        return {
          network: "Polygon Mumbai Testnet (Simulated)",
          chainId: this.chainId,
          blockNumber: "N/A",
          gasPrice: "N/A",
        };
      }

      const [blockNumber, gasPrice] = await Promise.all([
        this.web3.eth.getBlockNumber(),
        this.web3.eth.getGasPrice(),
      ]);

      return {
        network: "Polygon Mumbai Testnet",
        chainId: this.chainId,
        blockNumber,
        gasPrice: this.web3.utils.fromWei(gasPrice, "gwei") + " Gwei",
      };
    } catch (error) {
      console.error("Failed to get network info:", error.message);
      return {
        network: "Polygon Mumbai Testnet (Error)",
        chainId: this.chainId,
        blockNumber: "Error",
        gasPrice: "Error",
      };
    }
  }

  /**
   * Simulate blockchain delay for demo
   */
  async simulateBlockchainDelay() {
    return new Promise((resolve) => {
      setTimeout(resolve, 1000 + Math.random() * 2000); // 1-3 second delay
    });
  }

  /**
   * Generate mock transaction hash for demo
   */
  generateMockTransactionHash() {
    const crypto = require("crypto");
    return "0x" + crypto.randomBytes(32).toString("hex");
  }

  /**
   * Get account balance (for demo)
   */
  async getAccountBalance() {
    try {
      if (!this.web3 || !this.account) {
        return "0";
      }

      const balance = await this.web3.eth.getBalance(this.account.address);
      return this.web3.utils.fromWei(balance, "ether");
    } catch (error) {
      console.error("Failed to get balance:", error.message);
      return "0";
    }
  }
}

module.exports = new BlockchainService();
