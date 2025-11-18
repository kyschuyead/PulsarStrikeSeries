import { useMemo } from 'react';
import { useReadContract, useReadContracts } from 'wagmi';
import { CONTRACT_ADDRESS, PULSAR_STRIKE_SERIES_ABI } from '@/lib/contracts';

export interface Market {
  exists: boolean;
  marketId: string;
  question: string;
  category: string;
  oracleURI: string;
  creator: string;
  createdAt: bigint;
  lockTime: bigint;
  revealedYes: bigint;
  revealedNo: bigint;
  decryptable: boolean;
  revealed: boolean;
  resolved: boolean;
  outcomeYes: boolean;
}

export const useMarketList = () => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: PULSAR_STRIKE_SERIES_ABI,
    functionName: 'listMarkets',
  });
};

export const useMarketCount = () => {
  const { data: marketList, ...rest } = useMarketList();
  return {
    ...rest,
    data: marketList ? BigInt(marketList.length) : undefined,
  };
};

export const useMarket = (marketId: string) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: PULSAR_STRIKE_SERIES_ABI,
    functionName: 'getMarket',
    args: [marketId],
  });
};

export const useHasVoted = (marketId: string, address?: `0x${string}`) => {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: PULSAR_STRIKE_SERIES_ABI,
    functionName: 'hasAddressVoted',
    args: [marketId, address || '0x0000000000000000000000000000000000000000'],
    query: {
      enabled: !!address,
    },
  });
};

export const useAllMarkets = () => {
  const { data: marketList, isLoading: isLoadingList } = useMarketList();

  const { data: marketDetails, isLoading: isLoadingDetails } = useReadContracts({
    contracts:
      marketList?.map((marketId) => ({
        address: CONTRACT_ADDRESS,
        abi: PULSAR_STRIKE_SERIES_ABI,
        functionName: 'getMarket',
        args: [marketId],
      })) ?? [],
    query: {
      enabled: !!marketList && marketList.length > 0,
    },
  });

  const markets: Market[] = useMemo(() => {
    if (!marketList || !marketDetails) return [];

    return marketDetails
      .map((detail, idx) => {
        const result = detail.result as
          | [
              string,
              string,
              string,
              string,
              bigint,
              bigint,
              boolean,
              boolean,
              boolean,
              boolean,
              bigint,
              bigint
            ]
          | undefined;

        if (!result) return null;

        return {
          exists: true,
          marketId: marketList[idx],
          question: result[0],
          category: result[1],
          oracleURI: result[2],
          creator: result[3],
          createdAt: result[4],
          lockTime: result[5],
          decryptable: result[6],
          revealed: result[7],
          resolved: result[8],
          outcomeYes: result[9],
          revealedYes: result[10],
          revealedNo: result[11],
        } as Market;
      })
      .filter((m): m is Market => m !== null);
  }, [marketDetails, marketList]);

  return {
    markets,
    isLoading: isLoadingList || isLoadingDetails,
    marketCount: marketList?.length ?? 0,
  };
};

// Helper to calculate odds from revealed votes
export const calculateOdds = (yesVotes: bigint, noVotes: bigint) => {
  const total = Number(yesVotes) + Number(noVotes);
  if (total === 0) {
    return { yesOdds: 50, noOdds: 50 };
  }

  const yesOdds = Math.round((Number(yesVotes) / total) * 100);
  const noOdds = 100 - yesOdds;

  return { yesOdds, noOdds };
};

// Helper to format time remaining
export const getTimeRemaining = (lockTime: bigint) => {
  const now = Math.floor(Date.now() / 1000);
  const remaining = Number(lockTime) - now;

  if (remaining <= 0) return 'Ended';

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);

  if (days > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  return '<1h';
};

export const useUserVotes = (address?: `0x${string}`) => {
  const { data: marketList } = useMarketList();

  const { data: voteResults, isLoading } = useReadContracts({
    contracts:
      address && marketList && marketList.length > 0
        ? marketList.map((marketId) => ({
            address: CONTRACT_ADDRESS,
            abi: PULSAR_STRIKE_SERIES_ABI,
            functionName: 'hasAddressVoted',
            args: [marketId, address],
          }))
        : [],
    query: {
      enabled: !!address && !!marketList && marketList.length > 0,
    },
  });

  const hasVotedMap = useMemo(() => {
    if (!marketList || !voteResults || !address) return {};

    return marketList.reduce<Record<string, boolean>>((acc, marketId, idx) => {
      const result = voteResults[idx];
      acc[marketId] = Boolean(result?.result);
      return acc;
    }, {});
  }, [address, marketList, voteResults]);

  return { hasVotedMap, isLoading: !!address && isLoading };
};
