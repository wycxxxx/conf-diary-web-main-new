import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Heart, Eye, Lock } from "lucide-react";
import { NavLink } from "./NavLink";

interface DiaryCardProps {
  entryId: string;
  timestamp: string;
  isDeleted?: boolean;
  showActions?: boolean;
}

const DiaryCard = ({ entryId, timestamp, isDeleted = false, showActions = true }: DiaryCardProps) => {
  if (isDeleted) return null;

  return (
    <Card className="p-6 bg-card border-border hover:border-primary/30 transition-all hover:shadow-glow group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Lock className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-mono text-muted-foreground">Entry #{entryId}</p>
            <p className="text-xs text-muted-foreground mt-1">{timestamp}</p>
          </div>
        </div>
        {showActions && (
          <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
            <Heart className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="mb-4">
        <div className="p-4 rounded-lg bg-secondary/30 border border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="w-4 h-4" />
            <span className="font-mono">Encrypted Content</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            This entry is stored with end-to-end encryption on-chain
          </p>
        </div>
      </div>

      {showActions && (
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <NavLink to={`/entry/${entryId}`}>
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </NavLink>
          </Button>
          <Button variant="ghost" size="sm">
            <Heart className="w-4 h-4 mr-2" />
            Like
          </Button>
        </div>
      )}
    </Card>
  );
};

export default DiaryCard;
