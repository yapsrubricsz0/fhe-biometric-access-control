import { ethers } from "hardhat";

/**
 * Script to interact with deployed MockBiometricAccessControl contract
 * Demonstrates basic operations
 */
async function main() {
  const contractAddress = process.env.NEXT_PUBLIC_MOCK_CONTRACT_ADDRESS;

  if (!contractAddress || contractAddress === "0x0000000000000000000000000000000000000000") {
    console.error("❌ Contract address not set");
    console.log("Please deploy the contract first with: npm run deploy:sepolia");
    process.exit(1);
  }

  const [signer] = await ethers.getSigners();
  console.log("Interacting with contract as:", signer.address);

  const MockBiometricAccessControl = await ethers.getContractFactory("MockBiometricAccessControl");
  const contract = MockBiometricAccessControl.attach(contractAddress);

  // Check if user is registered
  const isRegistered = await contract.isRegistered(signer.address);
  console.log("\nUser registration status:", isRegistered);

  if (!isRegistered) {
    console.log("\n📝 Registering biometric template...");
    
    // Generate random biometric features
    const feature1 = BigInt(Math.floor(Math.random() * 10000) + 1000);
    const feature2 = BigInt(Math.floor(Math.random() * 10000) + 1000);
    const feature3 = BigInt(Math.floor(Math.random() * 10000) + 1000);
    const feature4 = BigInt(Math.floor(Math.random() * 10000) + 1000);

    console.log("Features:", {
      feature1: feature1.toString(),
      feature2: feature2.toString(),
      feature3: feature3.toString(),
      feature4: feature4.toString(),
    });

    const tx = await contract.registerBiometric(feature1, feature2, feature3, feature4);
    console.log("Transaction hash:", tx.hash);
    
    await tx.wait();
    console.log("✅ Registration successful!");

    // Verify registration
    const nowRegistered = await contract.isRegistered(signer.address);
    console.log("Updated registration status:", nowRegistered);

    // Get registration time
    const regTime = await contract.getRegistrationTime(signer.address);
    console.log("Registration time:", new Date(Number(regTime) * 1000).toLocaleString());

    // Try to verify access with same features (should succeed)
    console.log("\n🔐 Requesting access with matching biometric...");
    const accessTx = await contract.requestAccess(feature1, feature2, feature3, feature4);
    console.log("Access request transaction:", accessTx.hash);
    
    const receipt = await accessTx.wait();
    console.log("✅ Access request processed!");

    // Get access result
    const attemptCount = await contract.getAttemptCount();
    console.log("Total attempts:", attemptCount.toString());

    if (attemptCount > 0n) {
      const result = await contract.getAccessResult(0);
      console.log("Access granted:", result);
    }

  } else {
    console.log("User already registered!");
    
    // Get attempt count
    const attemptCount = await contract.getAttemptCount();
    console.log("Total verification attempts:", attemptCount.toString());

    // Get policy info
    const policyId = await contract.userPolicies(signer.address);
    console.log("Assigned policy ID:", policyId.toString());

    const policy = await contract.accessPolicies(policyId);
    console.log("Policy details:", {
      name: policy.name,
      threshold: policy.threshold.toString(),
      isActive: policy.isActive,
    });
  }

  console.log("\n✅ Interaction complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

