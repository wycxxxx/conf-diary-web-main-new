import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import DiaryCard from "@/components/DiaryCard";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { getConfDiaryContract } from "@/lib/eth";

interface TimelineEntry {
  entryId: string;
  timestamp: string;
  isDeleted: boolean;
}

const Timeline = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [entries, setEntries] = useState<TimelineEntry[]>([]);

  const loadEntries = async () => {
    try {
      setIsLoading(true);
      const { contract } = await getConfDiaryContract(false);

      // Read the latest 20 non-deleted entries
      const ids: bigint[] = await contract.getRecentEntries(20n);

      const enriched: TimelineEntry[] = [];
      for (const id of ids) {
        const diary = await contract.getDiaryEntry(id);
        if (diary.isDeleted) continue;
        const ts = Number(diary.timestamp) * 1000;
        enriched.push({
          entryId: id.toString(),
          timestamp: new Date(ts).toLocaleString(),
          isDeleted: diary.isDeleted,
        });
      }

      setEntries(enriched);
    } catch (error) {
      console.error("Failed to load timeline entries", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    void loadEntries();
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
                Recent Timeline
              </h1>
              <p className="text-muted-foreground">
                Encrypted diary entries from the community
              </p>
            </div>
            <Button 
              variant="outline" 
              size="icon"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>

          <div className="space-y-4">
            {entries.map((entry) => (
              <DiaryCard
                key={entry.entryId}
                entryId={entry.entryId}
                timestamp={entry.timestamp}
                isDeleted={entry.isDeleted}
              />
            ))}
          </div>

          {entries.length === 0 && !isLoading && (
            <div className="text-center py-16">
              <p className="text-muted-foreground">No entries yet. Be the first to create one!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Timeline;
