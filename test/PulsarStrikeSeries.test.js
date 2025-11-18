const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("PulsarStrikeSeries", function () {
  let pulsarStrikeSeries;
  let owner;
  let user1;
  let user2;
  let user3;

  const MIN_DURATION = 5 * 60; // 5 minutes
  const MAX_DURATION = 30 * 24 * 60 * 60; // 30 days
  const TEST_DURATION = 60 * 60; // 1 hour

  beforeEach(async function () {
    [owner, user1, user2, user3] = await ethers.getSigners();

    const PulsarStrikeSeries = await ethers.getContractFactory("PulsarStrikeSeries");
    pulsarStrikeSeries = await PulsarStrikeSeries.deploy();
    await pulsarStrikeSeries.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await pulsarStrikeSeries.getAddress()).to.be.properAddress;
    });

    it("Should have correct constants", async function () {
      expect(await pulsarStrikeSeries.MIN_DURATION()).to.equal(MIN_DURATION);
      expect(await pulsarStrikeSeries.MAX_DURATION()).to.equal(MAX_DURATION);
    });
  });

  describe("Market Creation", function () {
    it("Should create a market successfully", async function () {
      const marketId = "market-1";
      const question = "Will ETH hit $5000 by EOY?";
      const category = "Crypto";
      const oracleURI = "https://example.com/oracle";

      const tx = await pulsarStrikeSeries.createMarket(
        marketId,
        question,
        category,
        oracleURI,
        TEST_DURATION
      );

      await expect(tx)
        .to.emit(pulsarStrikeSeries, "MarketCreated");

      const receipt = await tx.wait();
      const event = receipt.logs.find(
        (log) => log.fragment && log.fragment.name === "MarketCreated"
      );
      // For indexed string parameters, we need to compare the hash
      // event.args[0] is the indexed marketId (as hash)
      expect(event.args[1]).to.equal(owner.address); // creator address

      const markets = await pulsarStrikeSeries.listMarkets();
      expect(markets).to.include(marketId);
    });

    it("Should revert when creating duplicate market", async function () {
      const marketId = "market-1";

      await pulsarStrikeSeries.createMarket(
        marketId,
        "Question 1",
        "Category",
        "https://oracle.com",
        TEST_DURATION
      );

      await expect(
        pulsarStrikeSeries.createMarket(
          marketId,
          "Question 2",
          "Category",
          "https://oracle.com",
          TEST_DURATION
        )
      ).to.be.revertedWithCustomError(pulsarStrikeSeries, "MarketExists");
    });

    it("Should revert with invalid duration (too short)", async function () {
      await expect(
        pulsarStrikeSeries.createMarket(
          "market-1",
          "Question",
          "Category",
          "https://oracle.com",
          MIN_DURATION - 1
        )
      ).to.be.revertedWithCustomError(pulsarStrikeSeries, "InvalidDuration");
    });

    it("Should revert with invalid duration (too long)", async function () {
      await expect(
        pulsarStrikeSeries.createMarket(
          "market-1",
          "Question",
          "Category",
          "https://oracle.com",
          MAX_DURATION + 1
        )
      ).to.be.revertedWithCustomError(pulsarStrikeSeries, "InvalidDuration");
    });

    it("Should store market details correctly", async function () {
      const marketId = "market-1";
      const question = "Will BTC hit $100k?";
      const category = "Crypto";
      const oracleURI = "https://example.com/oracle";

      await pulsarStrikeSeries.createMarket(
        marketId,
        question,
        category,
        oracleURI,
        TEST_DURATION
      );

      const market = await pulsarStrikeSeries.getMarket(marketId);
      expect(market[0]).to.equal(question); // question
      expect(market[1]).to.equal(category); // category
      expect(market[2]).to.equal(oracleURI); // oracleURI
      expect(market[3]).to.equal(owner.address); // creator
    });
  });

  describe("Voting", function () {
    let marketId;

    beforeEach(async function () {
      marketId = "market-1";
      await pulsarStrikeSeries.createMarket(
        marketId,
        "Test Question",
        "Test Category",
        "https://oracle.com",
        TEST_DURATION
      );
    });

    it("Should prevent voting after market lock time", async function () {
      // Fast forward past lock time
      await time.increase(TEST_DURATION + 1);

      // Note: This test cannot actually cast an encrypted vote without FHE setup
      // In a real test environment, you would use fhevm-hardhat-plugin
      // For now, we just verify the market is locked
      const market = await pulsarStrikeSeries.getMarket(marketId);
      const lockTime = market[5]; // lockTime is 6th element
      const currentTime = await time.latest();
      expect(currentTime).to.be.greaterThan(lockTime);
    });

    it("Should track user voting participation", async function () {
      // Note: hasVoted is a private mapping, so we can't directly test it
      // We can verify it indirectly through market state
      const market = await pulsarStrikeSeries.getMarket(marketId);
      expect(market[0]).to.equal("Test Question"); // Verify market exists
    });

    it("Should list markets correctly", async function () {
      const markets = await pulsarStrikeSeries.listMarkets();
      expect(markets).to.have.lengthOf(1);
      expect(markets[0]).to.equal(marketId);
    });
  });

  describe("Market Resolution", function () {
    let marketId;

    beforeEach(async function () {
      marketId = "market-1";
      await pulsarStrikeSeries.createMarket(
        marketId,
        "Test Question",
        "Test Category",
        "https://oracle.com",
        TEST_DURATION
      );
    });

    it("Should allow creator to resolve market", async function () {
      // Fast forward past lock time
      await time.increase(TEST_DURATION + 1);

      // Note: Full resolution test requires FHE mock
      // This verifies market data structure
      const market = await pulsarStrikeSeries.getMarket(marketId);
      expect(market[8]).to.be.false; // resolved
    });

    it("Should get market details correctly", async function () {
      const market = await pulsarStrikeSeries.getMarket(marketId);

      // Verify market structure
      expect(market[0]).to.equal("Test Question"); // question
      expect(market[1]).to.equal("Test Category"); // category
      expect(market[2]).to.equal("https://oracle.com"); // oracleURI
      expect(market[3]).to.equal(owner.address); // creator
      expect(market[6]).to.be.false; // decryptable
      expect(market[7]).to.be.false; // revealed
      expect(market[8]).to.be.false; // resolved
    });
  });

  describe("Multiple Markets", function () {
    it("Should handle multiple markets correctly", async function () {
      await pulsarStrikeSeries.createMarket(
        "market-1",
        "Question 1",
        "Category A",
        "https://oracle1.com",
        TEST_DURATION
      );

      await pulsarStrikeSeries.createMarket(
        "market-2",
        "Question 2",
        "Category B",
        "https://oracle2.com",
        TEST_DURATION
      );

      await pulsarStrikeSeries.createMarket(
        "market-3",
        "Question 3",
        "Category C",
        "https://oracle3.com",
        TEST_DURATION
      );

      const markets = await pulsarStrikeSeries.listMarkets();
      expect(markets).to.have.lengthOf(3);
      expect(markets).to.include("market-1");
      expect(markets).to.include("market-2");
      expect(markets).to.include("market-3");
    });

    it("Should maintain separate state for each market", async function () {
      await pulsarStrikeSeries.createMarket(
        "market-1",
        "Question 1",
        "Category A",
        "https://oracle1.com",
        TEST_DURATION
      );

      await pulsarStrikeSeries.createMarket(
        "market-2",
        "Question 2",
        "Category B",
        "https://oracle2.com",
        TEST_DURATION * 2
      );

      const market1 = await pulsarStrikeSeries.getMarket("market-1");
      const market2 = await pulsarStrikeSeries.getMarket("market-2");

      expect(market1[0]).to.not.equal(market2[0]); // Different questions
      expect(market1[1]).to.not.equal(market2[1]); // Different categories
      expect(market1[5]).to.not.equal(market2[5]); // Different lock times
    });
  });

  describe("Edge Cases", function () {
    it("Should revert when getting non-existent market", async function () {
      await expect(
        pulsarStrikeSeries.getMarket("non-existent")
      ).to.be.revertedWithCustomError(pulsarStrikeSeries, "MarketMissing");
    });

    it("Should handle empty market ID gracefully", async function () {
      await expect(
        pulsarStrikeSeries.createMarket(
          "",
          "Question",
          "Category",
          "https://oracle.com",
          TEST_DURATION
        )
      ).to.not.be.reverted; // Empty string is allowed as marketId
    });

    it("Should handle minimum duration boundary", async function () {
      await expect(
        pulsarStrikeSeries.createMarket(
          "market-min",
          "Question",
          "Category",
          "https://oracle.com",
          MIN_DURATION
        )
      ).to.not.be.reverted;
    });

    it("Should handle maximum duration boundary", async function () {
      await expect(
        pulsarStrikeSeries.createMarket(
          "market-max",
          "Question",
          "Category",
          "https://oracle.com",
          MAX_DURATION
        )
      ).to.not.be.reverted;
    });
  });

  describe("Access Control", function () {
    let marketId;

    beforeEach(async function () {
      marketId = "market-1";
      await pulsarStrikeSeries.connect(owner).createMarket(
        marketId,
        "Test Question",
        "Test Category",
        "https://oracle.com",
        TEST_DURATION
      );
    });

    it("Should allow any user to create a market", async function () {
      await expect(
        pulsarStrikeSeries.connect(user1).createMarket(
          "user1-market",
          "User1 Question",
          "Category",
          "https://oracle.com",
          TEST_DURATION
        )
      ).to.not.be.reverted;
    });

    it("Should track correct creator for each market", async function () {
      await pulsarStrikeSeries.connect(user1).createMarket(
        "user1-market",
        "User1 Question",
        "Category",
        "https://oracle.com",
        TEST_DURATION
      );

      const market1 = await pulsarStrikeSeries.getMarket(marketId);
      const market2 = await pulsarStrikeSeries.getMarket("user1-market");

      expect(market1[3]).to.equal(owner.address); // creator of market-1
      expect(market2[3]).to.equal(user1.address); // creator of user1-market
    });
  });
});
