import pkg from 'hardhat';
const { ethers } = pkg;

async function main() {
  console.log("Deploying MockBiometricAccessControl to Sepolia...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  const MockBiometricAccessControl = await ethers.getContractFactory("MockBiometricAccessControl");
  const contract = await MockBiometricAccessControl.deploy();

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("MockBiometricAccessControl deployed to:", contractAddress);
  console.log("\nUpdate your .env file with:");
  console.log(`NEXT_PUBLIC_MOCK_CONTRACT_ADDRESS=${contractAddress}`);
  console.log("\nDeployment successful!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

