import PulsarStrikeSeriesABI from '@/contracts/PulsarStrikeSeries.json';

export const CONTRACT_ADDRESS = '0xB101E7935222622aFf329162D29199a83E629286' as const;
export const SEPOLIA_CHAIN_ID = 11155111;

export const PULSAR_STRIKE_SERIES_ABI = PulsarStrikeSeriesABI.abi;

// Contract function names
export const CONTRACT_FUNCTIONS = {
  // Read functions
  GET_MARKET: 'getMarket',
  GET_MARKET_COUNT: 'getMarketCount',
  GET_MARKET_ID_AT: 'getMarketIdAt',
  HAS_VOTED: 'hasVoted',

  // Write functions
  CREATE_MARKET: 'createMarket',
  CAST_ENCRYPTED_VOTE: 'castEncryptedVote',
  PREPARE_REVEAL: 'prepareReveal',
  SUBMIT_REVEAL: 'submitReveal',
  RESOLVE_MARKET: 'resolveMarket',
} as const;

// Event names
export const CONTRACT_EVENTS = {
  MARKET_CREATED: 'MarketCreated',
  VOTE_SUBMITTED: 'VoteSubmitted',
  REVEAL_PREPARED: 'RevealPrepared',
  VOTES_REVEALED: 'VotesRevealed',
  MARKET_RESOLVED: 'MarketResolved',
} as const;

// Market durations (in seconds)
export const MARKET_DURATIONS = {
  ONE_DAY: 86400,
  ONE_WEEK: 604800,
  ONE_MONTH: 2592000,
  THREE_MONTHS: 7776000,
} as const;
