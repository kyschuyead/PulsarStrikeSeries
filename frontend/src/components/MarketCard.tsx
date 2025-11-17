import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Clock, Gift, Bookmark } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface MarketCardProps {
  id: string;
  title: string;
  image: string;
  yesOdds: number;
  noOdds: number;
  volume: string;
  endsIn: string;
}

export const MarketCard = ({
  id,
  title,
  image,
  yesOdds,
  noOdds,
  volume,
  endsIn,
}: MarketCardProps) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/market/${id}`);
  };

  return (
    <Card
      className="overflow-hidden bg-card hover:shadow-md transition-all duration-300 border-border/50 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="p-3 space-y-3">
        {/* Header with Image and Title */}
        <div className="flex gap-3">
          <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0 bg-muted">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://avatar.vercel.sh/${title}`;
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm leading-tight line-clamp-2 mb-1">
              {title}
            </h3>
            {/* Chance Indicator (Simplified for now as just text/icon if needed, or part of the title area) */}
          </div>
          <div className="flex-shrink-0">
            {/* Placeholder for a chance circle if needed, or just keep it clean */}
            <div className="relative w-10 h-10 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-muted/20"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  className="text-primary"
                  strokeDasharray={`${yesOdds}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
              </svg>
              <span className="absolute text-[10px] font-bold">{yesOdds}%</span>
            </div>
            <div className="text-[8px] text-center text-muted-foreground mt-0.5">chance</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="ghost"
            className="h-9 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 justify-between px-3"
          >
            <span className="text-xs font-medium">Yes</span>
            <span className="text-xs font-medium">95%</span> {/* Assuming price ~ odds */}
          </Button>
          <Button
            variant="ghost"
            className="h-9 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 justify-between px-3"
          >
            <span className="text-xs font-medium">No</span>
            <span className="text-xs font-medium">5%</span>
          </Button>
        </div>

        {/* Footer Stats */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span>{volume} Vol.</span>
            <Clock className="h-3 w-3" />
            <span>{endsIn}</span>
          </div>
          <div className="flex items-center gap-2">
            <Gift className="h-3 w-3 cursor-pointer hover:text-foreground" />
            <Bookmark className="h-3 w-3 cursor-pointer hover:text-foreground" />
          </div>
        </div>
      </div>
    </Card>
  );
};
