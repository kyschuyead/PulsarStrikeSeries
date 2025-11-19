import '@rainbow-me/rainbowkit/styles.css';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider, useAccount, usePublicClient } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Clock, TrendingUp, Users, DollarSign, ArrowLeft, Loader2 } from 'lucide-react';
import { config } from '@/lib/wagmi';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useMarket, calculateOdds, getTimeRemaining } from '@/hooks/useMarkets';
import { useVote } from '@/hooks/useVote';
import { useToast } from '@/hooks/use-toast';
import { CONTRACT_ADDRESS, PULSAR_STRIKE_SERIES_ABI } from '@/lib/contracts';

const queryClient = new QueryClient();

const MarketDetailContent = () => {
  const { marketId } = useParams<{ marketId: string }>();
  const navigate = useNavigate();
  const { address } = useAccount();
  const { toast } = useToast();

  const [selectedSide, setSelectedSide] = useState<'yes' | 'no' | null>(null);

  // Hooks for contract data
  const { data: contractMarket, isLoading: isLoadingMarket } = useMarket(marketId || '');
  const { castVote, isEncrypting, isPending, isConfirming, isSuccess, error, hash } = useVote();

  // Manual hasVoted fetching (like PollVault) to avoid caching issues
  const publicClient = usePublicClient();
  const [hasVoted, setHasVoted] = useState(false);
  const [isCheckingVote, setIsCheckingVote] = useState(false);

  // Fetch hasVoted status manually
  const fetchHasVoted = useCallback(async () => {
    if (!address || !marketId || !publicClient) {
      setHasVoted(false);
      return;
    }

    try {
      setIsCheckingVote(true);
      const voted = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: PULSAR_STRIKE_SERIES_ABI,
        functionName: 'hasVoted',
        args: [marketId, address],
      }) as boolean;

      console.log('[MarketDetail] hasVoted fetched:', voted, 'marketId:', marketId, 'address:', address);
      setHasVoted(voted);
    } catch (error) {
      console.error('[MarketDetail] Error fetching hasVoted:', error);
      setHasVoted(false);
    } finally {
      setIsCheckingVote(false);
    }
  }, [address, marketId, publicClient]);

  // Fetch hasVoted on mount and when address/marketId changes
  useEffect(() => {
    fetchHasVoted();
  }, [fetchHasVoted]);

  const market = useMemo(() => {
    if (!contractMarket || !marketId) return null;
    const [
      question,
      category,
      oracleURI,
      creator,
      createdAt,
      lockTime,
      decryptable,
      revealed,
      resolved,
      outcomeYes,
      revealedYes,
      revealedNo,
    ] = contractMarket as [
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
    ];

    const odds = calculateOdds(revealedYes, revealedNo);
    const totalVotes = Number(revealedYes + revealedNo);

    return {
      id: marketId,
      title: question,
      description: oracleURI || 'No oracle description provided.',
      category,
      creator,
      createdAt,
      lockTime,
      decryptable,
      revealed,
      resolved,
      outcomeYes,
      yesOdds: odds.yesOdds,
      noOdds: odds.noOdds,
      endDate: new Date(Number(lockTime) * 1000).toLocaleDateString(),
      endsIn: getTimeRemaining(lockTime),
      volume: `${totalVotes} votes`,
      participants: totalVotes,
      totalYesVotes: Number(revealedYes),
      totalNoVotes: Number(revealedNo),
    };
  }, [contractMarket, marketId]);

  // Handle encryption status
  useEffect(() => {
    if (isEncrypting) {
      toast({
        title: "Encrypting Vote",
        description: "Initializing FHE encryption and encrypting your vote...",
      });
    }
  }, [isEncrypting, toast]);

  // Handle pending transaction
  useEffect(() => {
    if (isPending && !isEncrypting && hash) {
      toast({
        title: "Transaction Pending",
        description: (
          <div className="flex flex-col gap-1">
            <p>Please confirm the transaction in your wallet...</p>
            <a
              href={`https://sepolia.etherscan.io/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 underline text-sm"
            >
              View on Etherscan →
            </a>
          </div>
        ),
      });
    }
  }, [isPending, isEncrypting, hash, toast]);

  // Handle confirming transaction
  useEffect(() => {
    if (isConfirming && hash) {
      toast({
        title: "Confirming Transaction",
        description: (
          <div className="flex flex-col gap-1">
            <p>Waiting for blockchain confirmation...</p>
            <a
              href={`https://sepolia.etherscan.io/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 underline text-sm"
            >
              View on Etherscan →
            </a>
          </div>
        ),
      });
    }
  }, [isConfirming, hash, toast]);

  // Handle vote success
  useEffect(() => {
    if (isSuccess && hash) {
      toast({
        title: "Vote Submitted!",
        description: (
          <div className="flex flex-col gap-1">
            <p>Your encrypted vote has been recorded on-chain.</p>
            <a
              href={`https://sepolia.etherscan.io/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 underline text-sm"
            >
              View on Etherscan →
            </a>
          </div>
        ),
      });
      setSelectedSide(null);

      // Refetch hasVoted status after successful vote - with a small delay to ensure blockchain state is updated
      setTimeout(() => {
        console.log('[MarketDetail] Refetching hasVoted after successful vote...');
        fetchHasVoted();
      }, 1000);
    }
  }, [isSuccess, hash, toast, fetchHasVoted]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit vote. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  if (isLoadingMarket) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading market data...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!market) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Market Not Found</h1>
            <Button onClick={() => navigate('/')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Markets
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const handleBet = (side: 'yes' | 'no') => {
    setSelectedSide(side);
  };

  const handleSubmitBet = async () => {
    if (!selectedSide || !marketId) return;

    if (!address) {
      toast({
        title: "Connect Wallet",
        description: "Please connect your wallet to vote.",
        variant: "destructive",
      });
      return;
    }

    if (hasVoted) {
      toast({
        title: "Already Voted",
        description: "You have already voted on this market.",
        variant: "destructive",
      });
      return;
    }

    try {
      await castVote(marketId, selectedSide === 'yes');
    } catch (err) {
      console.error('Vote error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-8">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={() => navigate('/')}
          className="mb-6 hover:bg-muted"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Markets
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Market Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Market Header */}
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm mb-3">
                    {market.category}
                  </div>
                  <h1 className="text-3xl font-bold mb-2">{market.title}</h1>
                  <p className="text-muted-foreground">{market.description}</p>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">Volume</div>
                    <div className="font-semibold">{market.volume}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">Participants</div>
                    <div className="font-semibold">{market.participants}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">Ends In</div>
                    <div className="font-semibold">{market.endsIn}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">End Date</div>
                    <div className="font-semibold">{market.endDate}</div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Odds Display */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Current Odds</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-lg bg-emerald-500/10 border-2 border-emerald-500/20">
                  <div className="text-emerald-700 dark:text-emerald-400 text-sm font-medium mb-2">YES</div>
                  <div className="text-4xl font-bold text-emerald-700 dark:text-emerald-400">{market.yesOdds}%</div>
                  <div className="text-sm text-muted-foreground mt-2">{market.totalYesVotes} votes</div>
                </div>
                <div className="p-6 rounded-lg bg-rose-500/10 border-2 border-rose-500/20">
                  <div className="text-rose-700 dark:text-rose-400 text-sm font-medium mb-2">NO</div>
                  <div className="text-4xl font-bold text-rose-700 dark:text-rose-400">{market.noOdds}%</div>
                  <div className="text-sm text-muted-foreground mt-2">{market.totalNoVotes} votes</div>
                </div>
              </div>
            </Card>

            {/* Market Context */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Market Context</h2>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div>
                  <span className="font-medium text-foreground">Creator:</span> {market.creator}
                </div>
                <div>
                  <span className="font-medium text-foreground">Resolution:</span> This market will resolve based on official price data from major cryptocurrency exchanges.
                </div>
                <div>
                  <span className="font-medium text-foreground">Privacy:</span> All votes are encrypted using FHE (Fully Homomorphic Encryption) and remain private until market resolution.
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column - Trading Panel */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-6">
              {/* Show "Already Voted" state if user has voted */}
              {hasVoted ? (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold">Vote Submitted</h2>

                  <div className="p-6 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-2 border-green-500/20">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                        <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <div className="font-semibold text-green-700 dark:text-green-400">Vote Recorded</div>
                        <div className="text-sm text-muted-foreground">Your encrypted vote is on-chain</div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between py-2 border-t border-green-500/20">
                        <span className="text-muted-foreground">Status:</span>
                        <span className="font-medium text-green-700 dark:text-green-400">Waiting for Results</span>
                      </div>
                      <div className="flex justify-between py-2 border-t border-green-500/20">
                        <span className="text-muted-foreground">Market Closes:</span>
                        <span className="font-medium">{market?.endDate || market?.endsIn}</span>
                      </div>
                      <div className="flex justify-between py-2 border-t border-green-500/20">
                        <span className="text-muted-foreground">Privacy:</span>
                        <span className="font-medium">FHE Encrypted</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-muted/50 text-sm space-y-2">
                    <div className="font-medium">What happens next?</div>
                    <ul className="space-y-1 text-muted-foreground ml-4 list-disc">
                      <li>Your vote remains encrypted until market closes</li>
                      <li>Results will be revealed after the lock time</li>
                      <li>You can check back to see the final outcome</li>
                    </ul>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/')}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Markets
                  </Button>
                </div>
              ) : (
                <div>
                  <h2 className="text-xl font-bold mb-4">Place Your Bet</h2>

                  {/* Status Indicators */}
                  {isEncrypting && (
                    <div className="mb-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-sm">
                      <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Initializing FHE encryption...
                      </div>
                    </div>
                  )}

                  {!address && (
                    <div className="mb-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-sm">
                      <div className="text-yellow-700 dark:text-yellow-400">
                        Connect your wallet to participate in this market.
                      </div>
                    </div>
                  )}

                  {hasVoted && (
                    <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-sm">
                      <div className="text-green-700 dark:text-green-400">
                        You have already voted on this market. Your encrypted vote is recorded on-chain.
                      </div>
                    </div>
                  )}

              {/* Side Selection */}
              <div className="space-y-3 mb-6">
                <Button
                  variant={selectedSide === 'yes' ? 'default' : 'outline'}
                  className={`w-full h-16 text-lg ${
                    selectedSide === 'yes'
                      ? 'bg-emerald-500 hover:bg-emerald-600'
                      : 'hover:bg-emerald-500/10'
                  }`}
                  onClick={() => handleBet('yes')}
                  disabled={hasVoted || isEncrypting || isPending || isConfirming}
                >
                  <div className="flex justify-between w-full items-center">
                    <span>Yes</span>
                    <span className="font-bold">{market.yesOdds}%</span>
                  </div>
                </Button>
                <Button
                  variant={selectedSide === 'no' ? 'default' : 'outline'}
                  className={`w-full h-16 text-lg ${
                    selectedSide === 'no'
                      ? 'bg-rose-500 hover:bg-rose-600'
                      : 'hover:bg-rose-500/10'
                  }`}
                  onClick={() => handleBet('no')}
                  disabled={hasVoted || isEncrypting || isPending || isConfirming}
                >
                  <div className="flex justify-between w-full items-center">
                    <span>No</span>
                    <span className="font-bold">{market.noOdds}%</span>
                  </div>
                </Button>
              </div>

              {selectedSide && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  {/* Submit Button */}
                  <Button
                    className="w-full h-12 text-lg"
                    onClick={handleSubmitBet}
                    disabled={
                      !selectedSide ||
                      isEncrypting ||
                      isPending ||
                      isConfirming ||
                      hasVoted
                    }
                  >
                    {isEncrypting && (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Encrypting Vote...
                      </>
                    )}
                    {isPending && !isEncrypting && (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Confirm in Wallet...
                      </>
                    )}
                    {isConfirming && !isPending && !isEncrypting && (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Confirming...
                      </>
                    )}
                    {!isEncrypting && !isPending && !isConfirming && (
                      hasVoted ? 'Already Voted' : 'Submit Bet'
                    )}
                  </Button>

                  {/* Info */}
                  <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t">
                    <div className="flex justify-between">
                      <span>Your vote:</span>
                      <span className="font-medium">
                        {selectedSide ? selectedSide.toUpperCase() : '--'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Odds:</span>
                      <span className="font-medium">
                        {selectedSide === 'yes' ? market.yesOdds : market.noOdds}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Stake:</span>
                      <span className="font-medium">Fixed entry fee</span>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground text-center mt-4">
                    Your vote is encrypted with fhEVM. Each wallet can vote once per market.
                  </p>
                </div>
              )}

              {!selectedSide && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Select YES or NO to place your vote
                </p>
              )}
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

const MarketDetail = () => {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <MarketDetailContent />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};

export default MarketDetail;
