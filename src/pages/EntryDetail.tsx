import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Heart, Unlock, ArrowLeft } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useToast } from "@/hooks/use-toast";
import { getConfDiaryContract } from "@/lib/eth";

interface EntryDetailState {
  entryId: string;
  timestamp: string;
  encryptedContent: string;
  encryptedAuthor: string;
  encryptedMood: string;
  likes: string;
}

const EntryDetail = () => {
  const { entryId } = useParams();
  const { toast } = useToast();
  const [entry, setEntry] = useState<EntryDetailState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!entryId) return;
      try {
        setIsLoading(true);
        const { contract, signer } = await getConfDiaryContract(true);
        const id = BigInt(entryId);

        const diary = await contract.getDiaryEntry(id);
        const likesHandle = await contract.getEntryLikes(id);

        const ts = Number(diary.timestamp) * 1000;

        setEntry({
          entryId: diary.entryId.toString(),
          timestamp: new Date(ts).toLocaleString(),
          encryptedContent: String(diary.encryptedContentHash),
          encryptedAuthor: String(diary.encryptedAuthorHash),
          encryptedMood: String(diary.encryptedMood),
          likes: String(likesHandle),
        });
      } catch (error) {
        console.error("Failed to load entry detail", error);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [entryId]);

  const handleLike = async () => {
    if (!entryId) return;
    try {
      setIsLiking(true);
      const { contract } = await getConfDiaryContract(true);
      const tx = await contract.likeEntry(BigInt(entryId));
      await tx.wait();

      toast({
        title: "Entry Liked",
        description: "Your like has been recorded on-chain (encrypted).",
      });

      // 重新加载点赞数
      const likesHandle = await contract.getEntryLikes(BigInt(entryId));
      setEntry((prev) =>
        prev
          ? {
              ...prev,
              likes: String(likesHandle),
            }
          : prev,
      );
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Failed to like entry",
        description: error?.message ?? "Please check your wallet and network.",
        variant: "destructive",
      });
    } finally {
      setIsLiking(false);
    }
  };

  const handleRequestDecryption = async () => {
    if (!entryId) return;
    try {
      const { contract } = await getConfDiaryContract(true);
      const tx = await contract.requestDecryption(BigInt(entryId));
      await tx.wait();

      toast({
        title: "Decryption Requested",
        description:
          "Your decryption request has been logged. Processing will occur off-chain.",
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
        <div className="max-w-3xl mx-auto">
          <Button variant="ghost" asChild className="mb-6">
            <NavLink to="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Timeline
            </NavLink>
          </Button>

          <Card className="p-8 bg-card border-border">
            {isLoading || !entry ? (
              <p className="text-muted-foreground text-sm">Loading encrypted entry from chain...</p>
            ) : (
              <>
                <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-2 font-mono">Entry #{entry.entryId}</h1>
                <p className="text-sm text-muted-foreground">{entry.timestamp}</p>
              </div>
              <Button onClick={handleLike} variant="outline" size="sm" disabled={isLiking}>
                <Heart className="w-4 h-4 mr-2" />
                {isLiking ? "Liking..." : "Like"}
              </Button>
            </div>

                <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                  Encrypted Content
                </h3>
                <div className="p-6 rounded-lg bg-secondary/30 border border-border">
                  <div className="flex items-center gap-3 mb-4">
                    <Lock className="w-5 h-5 text-primary" />
                    <span className="font-mono text-sm text-primary">FHE Encrypted Data</span>
                  </div>
                  <p className="text-sm text-muted-foreground font-mono break-all mb-4">
                    {entry.encryptedContent}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    This content is encrypted and stored on-chain. Only authorized parties can decrypt and view the actual content.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                    Author
                  </h3>
                  <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                    <p className="text-xs font-mono break-all text-muted-foreground">
                      {entry.encryptedAuthor}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">Encrypted</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                    Mood Rating
                  </h3>
                  <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                    <p className="text-xs font-mono break-all text-muted-foreground">
                      {entry.encryptedMood}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">Encrypted</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                  Likes
                </h3>
                <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    {entry.likes} - Encrypted count
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Like count is encrypted to preserve privacy. Can be decrypted off-chain by authorized parties.
                  </p>
                </div>
              </div>
            </div>

                <div className="mt-8 pt-6 border-t border-border">
              <Button 
                onClick={handleRequestDecryption}
                className="w-full bg-gradient-primary hover:shadow-glow transition-all"
              >
                <Unlock className="w-4 h-4 mr-2" />
                Request Decryption
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-3">
                Decryption requests are logged on-chain. Actual decryption happens off-chain via FHE SDK or authorized service.
              </p>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EntryDetail;
