const hre = require("hardhat");

async function main() {
  const contractAddress = "0xB101E7935222622aFf329162D29199a83E629286";
  const contract = await hre.ethers.getContractAt("PulsarStrikeSeries", contractAddress);

  console.log("Fetching market list from contract...");
  const marketIds = await contract.listMarkets();

  console.log(`\nTotal markets in contract: ${marketIds.length}`);
  console.log("\nMarket IDs:");
  marketIds.forEach((id, index) => {
    console.log(`${index + 1}. ${id}`);
  });
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
