/**
 * Smart Contract Deployment Script
 * Deploy WipeCertificate contract to Polygon Mumbai Testnet
 *
 * Usage: node scripts/deploy-contract.js
 */

const { Web3 } = require("web3");
const fs = require("fs");
const path = require("path");

// Contract compilation (you would use Hardhat/Truffle in production)
const contractSource = fs.readFileSync(
  path.join(__dirname, "../contracts/WipeCertificate.sol"),
  "utf8"
);

// Polygon Mumbai Testnet configuration
const MUMBAI_RPC = "https://rpc-mumbai.maticvigil.com";
const CHAIN_ID = 80001;

// Demo private key (DO NOT use in production!)
const DEMO_PRIVATE_KEY = "0x" + "1".repeat(64); // Placeholder - use real key

async function deployContract() {
  console.log("🚀 Deploying WipeCertificate contract to Polygon Mumbai...");

  try {
    // Initialize Web3
    const web3 = new Web3(MUMBAI_RPC);

    // Create account from private key
    const account = web3.eth.accounts.privateKeyToAccount(DEMO_PRIVATE_KEY);
    web3.eth.accounts.wallet.add(account);

    console.log("📝 Deployer address:", account.address);

    // Check balance
    const balance = await web3.eth.getBalance(account.address);
    console.log("💰 Balance:", web3.utils.fromWei(balance, "ether"), "MATIC");

    if (balance === "0") {
      console.log("⚠️  Warning: No MATIC balance. Get testnet MATIC from:");
      console.log("   https://faucet.polygon.technology/");
      console.log("   https://mumbaifaucet.com/");
    }

    // Contract bytecode (simplified for demo)
    // In production, use proper Solidity compiler
    const contractBytecode = generateContractBytecode();
    const contractABI = generateContractABI();

    // Create contract instance
    const contract = new web3.eth.Contract(contractABI);

    // Deploy contract
    console.log("📦 Deploying contract...");

    const deployTx = contract.deploy({
      data: contractBytecode,
    });

    const gasEstimate = await deployTx.estimateGas({ from: account.address });
    console.log("⛽ Estimated gas:", gasEstimate);

    const deployedContract = await deployTx.send({
      from: account.address,
      gas: gasEstimate,
      gasPrice: await web3.eth.getGasPrice(),
    });

    console.log("✅ Contract deployed successfully!");
    console.log("📍 Contract address:", deployedContract.options.address);
    console.log("🔗 Transaction hash:", deployedContract.transactionHash);

    // Save deployment info
    const deploymentInfo = {
      contractAddress: deployedContract.options.address,
      transactionHash: deployedContract.transactionHash,
      deployerAddress: account.address,
      network: "Polygon Mumbai Testnet",
      chainId: CHAIN_ID,
      deployedAt: new Date().toISOString(),
      abi: contractABI,
    };

    const deploymentPath = path.join(__dirname, "../deployment.json");
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));

    console.log("💾 Deployment info saved to deployment.json");

    // Test contract
    await testContract(web3, deployedContract, account.address);
  } catch (error) {
    console.error("❌ Deployment failed:", error.message);

    if (error.message.includes("insufficient funds")) {
      console.log("\n💡 Solution: Get testnet MATIC from faucet:");
      console.log("   https://faucet.polygon.technology/");
    }
  }
}

async function testContract(web3, contract, fromAddress) {
  console.log("\n🧪 Testing deployed contract...");

  try {
    // Test storing a certificate
    const testHash = web3.utils.sha3("test-certificate-" + Date.now());

    console.log("📝 Storing test certificate...");
    const storeTx = await contract.methods.storeCertificate(testHash).send({
      from: fromAddress,
      gas: 100000,
    });

    console.log("✅ Certificate stored! TX:", storeTx.transactionHash);

    // Test verifying certificate
    console.log("🔍 Verifying certificate...");
    const verifyResult = await contract.methods
      .verifyCertificate(testHash)
      .call();

    console.log("✅ Verification result:", verifyResult);

    // Get total certificates
    const totalCerts = await contract.methods.getTotalCertificates().call();
    console.log("📊 Total certificates:", totalCerts);

    console.log("🎉 Contract test completed successfully!");
  } catch (error) {
    console.error("❌ Contract test failed:", error.message);
  }
}

function generateContractBytecode() {
  // Simplified bytecode for demo
  // In production, compile with Hardhat/Truffle
  return "0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff16021790555060008055348015610060576000fd5b50610060565b6000604051905090565b600080fd5b600080fd5b600080fd5b600080fd5b6000601f19601f8301169050919050565b7f4e487b7100000000000000000000000000000000000000000000000000000000600052604160045260246000fd5b6100c98261008a565b810181811067ffffffffffffffff821117156100e8576100e761009b565b5b80604052505050565b60006100fb610067565b905061010782826100c0565b919050565b600067ffffffffffffffff8211156101275761012661009b565b5b6101308261008a565b9050602081019050919050565b82818337600083830152505050565b600061015f61015a8461010c565b6100f1565b90508281526020810184848401111561017b5761017a610085565b5b61018684828561013d565b509392505050565b600082601f8301126101a3576101a2610080565b5b81356101b384826020860161014c565b91505092915050565b6000602082840312156101d2576101d1610071565b5b600082013567ffffffffffffffff8111156101f0576101ef610076565b5b6101fc8482850161018e565b91505092915050565b600081519050919050565b600082825260208201905092915050565b60005b8381101561023f578082015181840152602081019050610224565b8381111561024e576000848401525b50505050565b600061025f82610205565b6102698185610210565b9350610279818560208601610221565b6102828161008a565b840191505092915050565b600060208201905081810360008301526102a78184610254565b905092915050565b7f4e487b7100000000000000000000000000000000000000000000000000000000600052602260045260246000fd5b600060028204905060018216806102f657607f821691505b6020821081141561030a576103096102af565b5b50919050565b7f43657274696669636174652068617368206361..."; // Truncated for demo
}

function generateContractABI() {
  return [
    {
      inputs: [{ name: "certificateHash", type: "string" }],
      name: "storeCertificate",
      outputs: [],
      stateMutability: "nonpayable",
      type: "function",
    },
    {
      inputs: [{ name: "certificateHash", type: "string" }],
      name: "verifyCertificate",
      outputs: [
        { name: "exists", type: "bool" },
        { name: "issuer", type: "address" },
        { name: "timestamp", type: "uint256" },
      ],
      stateMutability: "nonpayable",
      type: "function",
    },
    {
      inputs: [{ name: "certificateHash", type: "string" }],
      name: "getCertificateDetails",
      outputs: [
        { name: "exists", type: "bool" },
        { name: "issuer", type: "address" },
        { name: "timestamp", type: "uint256" },
        { name: "verifications", type: "uint256" },
      ],
      stateMutability: "view",
      type: "function",
    },
    {
      inputs: [],
      name: "getTotalCertificates",
      outputs: [{ name: "", type: "uint256" }],
      stateMutability: "view",
      type: "function",
    },
  ];
}

// Run deployment if called directly
if (require.main === module) {
  deployContract().catch(console.error);
}

module.exports = { deployContract };
