import "@rainbow-me/rainbowkit/styles.css";
import { RainbowKitProvider } from "@rainbow-me/rainbowkit";
import { WagmiProvider, useAccount } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { config } from "@/lib/wagmi";
import { useAllMarkets, calculateOdds, getTimeRemaining, useUserVotes } from "@/hooks/useMarkets";
import { Activity, Award, History, Loader2, TrendingDown, TrendingUp } from "lucide-react";

const queryClient = new QueryClient();

const ProfileContent = () => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const { markets, isLoading } = useAllMarkets();
  const { hasVotedMap, isLoading: isVotesLoading } = useUserVotes(address);

  const participation = useMemo(() => {
    return markets.map((market) => ({
      market,
      hasVoted: !!hasVotedMap[market.marketId],
    }));
  }, [markets, hasVotedMap]);

  const votedMarkets = participation.filter((p) => p.hasVoted);
  const stats = useMemo(() => {
    const now = Math.floor(Date.now() / 1000);
    return {
      totalBets: votedMarkets.length,
      activePositions: votedMarkets.filter(
        (p) => !p.market.revealed && now < Number(p.market.lockTime)
      ).length,
      decryptableMarkets: votedMarkets.filter((p) => p.market.decryptable).length,
      revealedMarkets: votedMarkets.filter((p) => p.market.revealed).length,
      resolvedMarkets: votedMarkets.filter((p) => p.market.resolved).length,
    };
  }, [votedMarkets]);

  const isDataLoading = isLoading || isVotesLoading;

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-8">
          <Card className="p-12 text-center">
            <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
            <p className="text-muted-foreground mb-6">
              Please connect your wallet to view your profile and on-chain history.
            </p>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Profile</h1>
          <p className="text-muted-foreground">
            {address?.slice(0, 6)}...{address?.slice(-4)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Votes</p>
                <p className="text-2xl font-bold">{stats.totalBets}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <History className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold">{stats.activePositions}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <TrendingUp className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Decryptable</p>
                <p className="text-2xl font-bold">{stats.decryptableMarkets}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <TrendingDown className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Revealed</p>
                <p className="text-2xl font-bold">{stats.revealedMarkets}</p>
              </div>
            </div>
          </Card>

  <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Award className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>
                <p className="text-2xl font-bold">{stats.resolvedMarkets}</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Voting History</h2>
          {isDataLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Loading on-chain activity...
            </div>
          ) : votedMarkets.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No encrypted votes yet</p>
              <Button variant="outline" className="mt-4" onClick={() => navigate("/")}>
                Explore Markets
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {votedMarkets.map(({ market }) => {
                const { yesOdds, noOdds } = calculateOdds(market.revealedYes, market.revealedNo);
                const status = market.resolved
                  ? `Resolved (${market.outcomeYes ? "YES" : "NO"})`
                  : market.revealed
                  ? "Revealed"
                  : market.decryptable
                  ? "Decryptable"
                  : Math.floor(Date.now() / 1000) >= Number(market.lockTime)
                  ? "Locked"
                  : "Open";

                return (
                  <div
                    key={market.marketId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/market/${market.marketId}`)}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{market.question}</h3>
                      <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                        <span>{market.category || "General"}</span>
                        <span>•</span>
                        <span>Ends {getTimeRemaining(market.lockTime)}</span>
                        {market.revealed && (
                          <>
                            <span>•</span>
                            <span>
                              YES {market.revealedYes.toString()} / NO {market.revealedNo.toString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-3 sm:mt-0 text-sm">
                      <div className="text-right">
                        <p className="font-semibold">{status}</p>
                        <p className="text-muted-foreground">
                          Odds: YES {yesOdds}% / NO {noOdds}%
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

const Profile = () => (
  <WagmiProvider config={config}>
    <QueryClientProvider client={queryClient}>
      <RainbowKitProvider>
        <ProfileContent />
      </RainbowKitProvider>
    </QueryClientProvider>
  </WagmiProvider>
);

export default Profile;
