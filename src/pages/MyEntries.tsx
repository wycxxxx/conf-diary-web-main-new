import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Unlock } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useToast } from "@/hooks/use-toast";
import { getConfDiaryContract } from "@/lib/eth";

interface MyEntry {
  entryId: string;
  timestamp: string;
  isDeleted: boolean;
}

const MyEntries = () => {
  const { toast } = useToast();
  const [entries, setEntries] = useState<MyEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadEntries = async () => {
    try {
      setIsLoading(true);
      const { contract, signer } = await getConfDiaryContract(true);
      const userAddress = await signer.getAddress();

      const ids: bigint[] = await contract.getUserEntries(userAddress);

      const enriched: MyEntry[] = [];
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
      console.error("Failed to load user entries", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  const handleDelete = async (entryId: string) => {
    try {
      const { contract } = await getConfDiaryContract(true);
      const tx = await contract.deleteDiaryEntry(BigInt(entryId));
      await tx.wait();

      toast({
        title: "Entry Deleted",
        description: `Entry #${entryId} has been marked as deleted on-chain.`,
      });

      void loadEntries();
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Failed to delete entry",
        description: error?.message ?? "Please check your wallet and network.",
        variant: "destructive",
      });
    }
  };

  const handleRequestDecryption = async (entryId: string) => {
    try {
      const { contract } = await getConfDiaryContract(true);
      const tx = await contract.requestDecryption(BigInt(entryId));
      await tx.wait();

      toast({
        title: "Decryption Requested",
        description:
          "Your decryption request has been recorded. Decryption will be processed off-chain.",
      });
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Failed to request decryption",
        description: error?.message ?? "Please check your wallet and network.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
              My Diary Entries
            </h1>
            <p className="text-muted-foreground">
              Manage your encrypted diary entries
            </p>
          </div>

          <div className="space-y-4">
            {entries.map((entry) => (
              <Card key={entry.entryId} className="p-6 bg-card border-border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-mono text-lg text-foreground">Entry #{entry.entryId}</h3>
                      <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                        Encrypted
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{entry.timestamp}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRequestDecryption(entry.entryId)}
                    >
                      <Unlock className="w-4 h-4 mr-2" />
                      Decrypt
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <NavLink to={`/entry/${entry.entryId}`}>
                        View
                      </NavLink>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(entry.entryId)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {entries.length === 0 && !isLoading && (
            <div className="text-center py-16">
              <p className="text-muted-foreground mb-4">You haven't created any entries yet.</p>
              <Button asChild className="bg-gradient-primary">
                <NavLink to="/create">Create Your First Entry</NavLink>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyEntries;
