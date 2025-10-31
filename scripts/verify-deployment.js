import { ethers } from "hardhat";

async function main() {
  const contractAddress = process.env.NEXT_PUBLIC_MOCK_CONTRACT_ADDRESS;

  if (!contractAddress || contractAddress === "0x0000000000000000000000000000000000000000") {
    console.error("❌ Contract address not set in environment variables");
    console.log("Please set NEXT_PUBLIC_MOCK_CONTRACT_ADDRESS in your .env file");
    process.exit(1);
  }

  console.log("🔍 Verifying deployment...");
  console.log("Contract address:", contractAddress);

  try {
    const MockBiometricAccessControl = await ethers.getContractFactory("MockBiometricAccessControl");
    const contract = MockBiometricAccessControl.attach(contractAddress);

    // Check if contract exists
    const code = await ethers.provider.getCode(contractAddress);
    if (code === "0x") {
      console.error("❌ No contract found at this address");
      process.exit(1);
    }

    console.log("✅ Contract exists at address");

    // Get owner
    const owner = await contract.owner();
    console.log("Owner:", owner);

    // Get policy counter
    const policyCounter = await contract.policyCounter();
    console.log("Policy counter:", policyCounter.toString());

    // Get default policy
    const defaultPolicy = await contract.accessPolicies(0);
    console.log("Default policy:", {
      name: defaultPolicy.name,
      threshold: defaultPolicy.threshold.toString(),
      isActive: defaultPolicy.isActive,
    });

    console.log("\n✅ Deployment verified successfully!");
    console.log("\n📝 Contract is ready to use:");
    console.log("- Users can register biometric templates");
    console.log("- Users can verify access");
    console.log("- Owner can manage policies and admins");

  } catch (error) {
    console.error("❌ Error verifying deployment:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

