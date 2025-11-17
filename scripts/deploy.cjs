const hre = require("hardhat");

async function main() {
  console.log("Deploying PulsarStrikeSeries contract to Sepolia...");

  const PulsarStrikeSeries = await hre.ethers.getContractFactory("PulsarStrikeSeries");
  const contract = await PulsarStrikeSeries.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("✅ PulsarStrikeSeries deployed to:", address);
  console.log("\n📋 Update frontend/src/constants/contracts.ts with this address:");
  console.log(`export const PULSAR_STRIKE_SERIES_ADDRESS = "${address}" as \`0x\${string}\`;`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
