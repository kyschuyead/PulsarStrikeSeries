import { MarketCard } from './MarketCard';
import { useMarketList } from '@/hooks/useMarkets';
import { Loader2 } from 'lucide-react';

// Image mapping for market IDs
const getMarketImage = (marketId: string) => {
  const imageMap: Record<string, string> = {
    'russia-ukraine-ceasefire-2025': 'https://picsum.photos/seed/war/200/200',
    'fed-decision-dec-2024': 'https://picsum.photos/seed/fed/200/200',
    'trump-epstein-files': 'https://picsum.photos/seed/trump/200/200',
    'ukraine-peace-plan-2025': 'https://picsum.photos/seed/peace/200/200',
    'elon-tweets-nov-2025': 'https://picsum.photos/seed/musk/200/200',
    'epstein-list-2025': 'https://picsum.photos/seed/list/200/200',
    'nothing-happens-nov': 'https://picsum.photos/seed/nothing/200/200',
    'maduro-out-2025': 'https://picsum.photos/seed/maduro/200/200',
  };
  return imageMap[marketId] || `https://picsum.photos/seed/${marketId}/200/200`;
};

export const Markets = () => {
  const { data: marketIds, isLoading, refetch } = useMarketList();

  // Debug: log the market IDs
  console.log('[Markets] Market IDs from contract:', marketIds);
  console.log('[Markets] Is loading:', isLoading);

  if (isLoading) {
    return (
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const markets = (marketIds || []).map((marketId) => ({
    id: marketId,
    title: marketId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') + '?',
    image: getMarketImage(marketId),
    yesOdds: 50,
    noOdds: 50,
    volume: '$0',
    endsIn: 'TBD',
  }));

  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Active Markets</h2>
            <span className="text-sm text-muted-foreground">
              {markets.length} on-chain market{markets.length !== 1 ? 's' : ''}
            </span>
          </div>

          {markets.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              No active markets found
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {markets.map((market, index) => (
                <div key={market.id} className="animate-in fade-in zoom-in-95 duration-500" style={{ animationDelay: `${index * 0.05}s` }}>
                  <MarketCard {...market} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
