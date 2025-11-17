const hre = require("hardhat");

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS || "0xB101E7935222622aFf329162D29199a83E629286";

  console.log("Seeding markets to contract:", contractAddress);

  const PulsarStrikeSeries = await hre.ethers.getContractFactory("PulsarStrikeSeries");
  const contract = await PulsarStrikeSeries.attach(contractAddress);

  // Define markets to create
  // Note: duration is in seconds (5 minutes to 30 days)
  const ONE_DAY = 24 * 60 * 60;
  const ONE_HOUR = 60 * 60;

  const markets = [
    {
      marketId: "russia-ukraine-ceasefire-2025",
      question: "Russia x Ukraine ceasefire in 2025?",
      category: "Politics",
      oracleURI: "https://api.example.com/oracle/russia-ukraine",
      duration: 30 * ONE_DAY, // 30 days
    },
    {
      marketId: "fed-decision-dec-2024",
      question: "Fed decision in December?",
      category: "Finance",
      oracleURI: "https://api.example.com/oracle/fed-decision",
      duration: 25 * ONE_DAY, // 25 days
    },
    {
      marketId: "trump-epstein-files",
      question: "Will Trump release Epstein files by Nov 30?",
      category: "Politics",
      oracleURI: "https://api.example.com/oracle/trump-epstein",
      duration: 7 * ONE_DAY, // 7 days
    },
    {
      marketId: "ukraine-peace-plan-2025",
      question: "Ukraine agrees to US-approved peace plan by 2025?",
      category: "Politics",
      oracleURI: "https://api.example.com/oracle/ukraine-peace",
      duration: 30 * ONE_DAY, // 30 days
    },
    {
      marketId: "elon-tweets-nov-2025",
      question: "Elon Musk # tweets November 18 - November 25, 2025?",
      category: "Social Media",
      oracleURI: "https://api.example.com/oracle/elon-tweets",
      duration: 30 * ONE_DAY, // 30 days
    },
    {
      marketId: "epstein-list-2025",
      question: "Epstein client list released in 2025?",
      category: "Politics",
      oracleURI: "https://api.example.com/oracle/epstein-list",
      duration: 30 * ONE_DAY, // 30 days
    },
    {
      marketId: "nothing-happens-nov",
      question: "Nothing Ever Happens: November",
      category: "General",
      oracleURI: "https://api.example.com/oracle/nothing-happens",
      duration: 10 * ONE_DAY, // 10 days
    },
    {
      marketId: "maduro-out-2025",
      question: "Maduro out by 2025?",
      category: "Politics",
      oracleURI: "https://api.example.com/oracle/maduro",
      duration: 30 * ONE_DAY, // 30 days
    },
  ];

  console.log(`\nCreating ${markets.length} markets...\n`);

  for (let i = 0; i < markets.length; i++) {
    const market = markets[i];
    try {
      console.log(`${i + 1}. Creating market: ${market.question}`);
      console.log(`   Market ID: ${market.marketId}`);
      console.log(`   Category: ${market.category}`);
      console.log(`   Duration: ${market.duration / ONE_DAY} days`);

      const tx = await contract.createMarket(
        market.marketId,
        market.question,
        market.category,
        market.oracleURI,
        market.duration
      );

      console.log(`   Transaction hash: ${tx.hash}`);
      console.log(`   Waiting for confirmation...`);

      const receipt = await tx.wait();
      console.log(`   ✅ Market created! Gas used: ${receipt.gasUsed.toString()}`);
      console.log();

      // Wait a bit between transactions to avoid nonce issues
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`   ❌ Error creating market: ${error.message}`);
      if (error.message.includes("Market already exists")) {
        console.log(`   ⚠️  Market "${market.marketId}" already exists, skipping...`);
      }
      console.log();
    }
  }

  // Get final market list
  const allMarketIds = await contract.listMarkets();
  console.log(`\n✅ Total markets on-chain: ${allMarketIds.length}`);

  // Display all market IDs
  console.log("\n📋 All Market IDs:");
  for (let i = 0; i < allMarketIds.length; i++) {
    console.log(`   ${i + 1}. ${allMarketIds[i]}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
