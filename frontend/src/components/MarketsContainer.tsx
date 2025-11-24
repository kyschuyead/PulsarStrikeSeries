import { MarketCard } from './MarketCard';
import { useAllMarkets, calculateOdds, getTimeRemaining } from '@/hooks/useMarkets';

export const MarketsContainer = () => {
  const { markets, isLoading, marketCount } = useAllMarkets();

  const formattedMarkets = markets.map((market) => {
    const { yesOdds, noOdds } = calculateOdds(market.revealedYes, market.revealedNo);
    const totalVotes = Number(market.revealedYes + market.revealedNo);

    return {
      id: market.marketId,
      title: market.question || 'Untitled Market',
      image: `https://avatar.vercel.sh/${market.marketId}?size=200`,
      yesOdds,
      noOdds,
      volume: `${totalVotes} votes`,
      endsIn: getTimeRemaining(market.lockTime),
    };
  });

  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Active Markets</h2>
            <div className="text-sm text-muted-foreground">
              {isLoading ? (
                <span>Loading...</span>
              ) : marketCount > 0 ? (
                <span>{marketCount} on-chain markets</span>
              ) : (
                <span>No on-chain markets yet. Connect wallet to create one.</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {!isLoading && formattedMarkets.length === 0 && (
              <p className="text-muted-foreground text-sm col-span-full">
                No markets found. Be the first to create one!
              </p>
            )}
            {formattedMarkets.map((market, index) => (
              <div
                key={market.id}
                className="animate-in fade-in zoom-in-95 duration-500"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <MarketCard {...market} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
