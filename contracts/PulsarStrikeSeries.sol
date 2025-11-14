// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, ebool, euint64, externalEbool } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title Pulsar Strike Series
 * @notice Binary prediction markets where each event tracks YES/NO votes privately via FHE.
 *         Users select a market, submit a single encrypted direction, and results remain
 *         hidden until the creator (or anyone) requests a public reveal. No stake weighting.
 */
contract PulsarStrikeSeries is ZamaEthereumConfig {
    struct Market {
        bool exists;
        string marketId;
        string question;
        string category;
        string oracleURI;
        address creator;
        uint256 createdAt;
        uint256 lockTime;
        euint64 yesVotes;
        euint64 noVotes;
        bytes32 yesHandle;
        bytes32 noHandle;
        uint64 revealedYes;
        uint64 revealedNo;
        bool decryptable;
        bool revealed;
        bool resolved;
        bool outcomeYes;
    }

    mapping(string => Market) private markets;
    mapping(string => mapping(address => bool)) private hasVoted;
    string[] private marketIds;

    event MarketCreated(string indexed marketId, address indexed creator, uint256 lockTime);
    event VoteSubmitted(string indexed marketId, address indexed voter);
    event RevealPrepared(string indexed marketId, bytes32 yesHandle, bytes32 noHandle);
    event VotesRevealed(string indexed marketId, uint64 yesVotes, uint64 noVotes);
    event MarketResolved(string indexed marketId, bool outcomeYes);

    error MarketExists();
    error MarketMissing();
    error InvalidDuration();
    error Locked();
    error AlreadyVoted();
    error RevealPending();
    error RevealNotReady();
    error AlreadyRevealed();
    error NotCreator();
    error AlreadyResolved();

    uint256 public constant MIN_DURATION = 5 minutes;
    uint256 public constant MAX_DURATION = 30 days;

    /** --------------------- Market Lifecycle --------------------- */

    function createMarket(
        string calldata marketId,
        string calldata question,
        string calldata category,
        string calldata oracleURI,
        uint256 duration
    ) external {
        if (markets[marketId].exists) revert MarketExists();
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidDuration();

        Market storage m = markets[marketId];
        m.exists = true;
        m.marketId = marketId;
        m.question = question;
        m.category = category;
        m.oracleURI = oracleURI;
        m.creator = msg.sender;
        m.createdAt = block.timestamp;
        m.lockTime = block.timestamp + duration;
        m.yesVotes = FHE.asEuint64(0);
        m.noVotes = FHE.asEuint64(0);

        FHE.allowThis(m.yesVotes);
        FHE.allowThis(m.noVotes);

        marketIds.push(marketId);
        emit MarketCreated(marketId, msg.sender, m.lockTime);
    }

    function castEncryptedVote(
        string calldata marketId,
        externalEbool encryptedChoice,
        bytes calldata proof
    ) external {
        Market storage m = markets[marketId];
        if (!m.exists) revert MarketMissing();
        if (block.timestamp >= m.lockTime || m.decryptable || m.revealed) revert Locked();
        if (hasVoted[marketId][msg.sender]) revert AlreadyVoted();

        hasVoted[marketId][msg.sender] = true;
        ebool choice = FHE.fromExternal(encryptedChoice, proof);

        euint64 one = FHE.asEuint64(1);
        euint64 zero = FHE.asEuint64(0);

        m.yesVotes = FHE.add(m.yesVotes, FHE.select(choice, one, zero));
        m.noVotes = FHE.add(m.noVotes, FHE.select(choice, zero, one));

        emit VoteSubmitted(marketId, msg.sender);
    }

    /** --------------------- Reveal Flow --------------------- */

    function prepareReveal(string calldata marketId) external {
        Market storage m = markets[marketId];
        if (!m.exists) revert MarketMissing();
        if (block.timestamp < m.lockTime) revert Locked();
        if (m.decryptable) revert RevealPending();
        if (m.revealed) revert AlreadyRevealed();

        m.yesVotes = FHE.makePubliclyDecryptable(m.yesVotes);
        m.noVotes = FHE.makePubliclyDecryptable(m.noVotes);
        m.yesHandle = FHE.toBytes32(m.yesVotes);
        m.noHandle = FHE.toBytes32(m.noVotes);
        m.decryptable = true;

        emit RevealPrepared(marketId, m.yesHandle, m.noHandle);
    }

    function submitReveal(
        string calldata marketId,
        bytes calldata clearValues,
        bytes calldata proof
    ) external {
        Market storage m = markets[marketId];
        if (!m.exists) revert MarketMissing();
        if (!m.decryptable) revert RevealNotReady();
        if (m.revealed) revert AlreadyRevealed();

        bytes32[] memory handles = new bytes32[](2);
        handles[0] = m.yesHandle;
        handles[1] = m.noHandle;
        FHE.checkSignatures(handles, clearValues, proof);

        uint64[] memory totals = abi.decode(clearValues, (uint64[]));
        require(totals.length == 2, "Invalid totals");

        m.revealedYes = totals[0];
        m.revealedNo = totals[1];
        m.decryptable = false;
        m.revealed = true;

        emit VotesRevealed(marketId, totals[0], totals[1]);
    }

    function resolveMarket(string calldata marketId, bool outcomeYes) external {
        Market storage m = markets[marketId];
        if (!m.exists) revert MarketMissing();
        if (msg.sender != m.creator) revert NotCreator();
        if (!m.revealed) revert RevealNotReady();
        if (m.resolved) revert AlreadyResolved();

        m.outcomeYes = outcomeYes;
        m.resolved = true;
        emit MarketResolved(marketId, outcomeYes);
    }

    /** --------------------- Views --------------------- */

    function listMarkets() external view returns (string[] memory) {
        return marketIds;
    }

    function getMarket(string calldata marketId)
        external
        view
        returns (
            string memory question,
            string memory category,
            string memory oracleURI,
            address creator,
            uint256 createdAt,
            uint256 lockTime,
            bool decryptable,
            bool revealed,
            bool resolved,
            bool outcomeYes,
            uint64 revealedYes,
            uint64 revealedNo
        )
    {
        Market storage m = markets[marketId];
        if (!m.exists) revert MarketMissing();
        return (
            m.question,
            m.category,
            m.oracleURI,
            m.creator,
            m.createdAt,
            m.lockTime,
            m.decryptable,
            m.revealed,
            m.resolved,
            m.outcomeYes,
            m.revealedYes,
            m.revealedNo
        );
    }

    function getRevealHandles(string calldata marketId) external view returns (bytes32 yesHandle, bytes32 noHandle) {
        Market storage m = markets[marketId];
        if (!m.exists) revert MarketMissing();
        return (m.yesHandle, m.noHandle);
    }

    function hasAddressVoted(string calldata marketId, address voter) external view returns (bool) {
        Market storage m = markets[marketId];
        if (!m.exists) revert MarketMissing();
        return hasVoted[marketId][voter];
    }
}
