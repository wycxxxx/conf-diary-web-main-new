import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, TrendingDown, Minus, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getConfDiaryContract } from "@/lib/eth";
import { initializeFHE } from "@/lib/fhe";

type ComparisonResult = "happier" | "less-happy" | "equal";

const MoodCompare = () => {
  const [otherAddress, setOtherAddress] = useState("");
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const { toast } = useToast();

  const handleCompare = async () => {
    if (!otherAddress) {
      toast({
        title: "Error",
        description: "Please enter an address to compare with.",
        variant: "destructive",
      });
      return;
    }

    setIsComparing(true);

    try {
      const { contract } = await getConfDiaryContract(true);
      const fhe = await initializeFHE();
      const contractAddress = await contract.getAddress();

      // Execute on-chain comparison first, then read latest result after authorization
      const tx = await contract.amIHappierThan(otherAddress);
      await tx.wait();
      const encryptedResult = await contract.getLastHappinessComparison(otherAddress);

      // Decrypt on client side using FHE SDK
      const clear = await fhe.decrypt(contractAddress, encryptedResult);

      // clear is 0/1, can also use compareMoodSum for more complex comparison
      const numeric = Number(clear);
      let result: ComparisonResult;
      if (Number.isNaN(numeric)) {
        result = "equal";
      } else if (numeric === 1) {
        result = "happier";
      } else if (numeric === 0) {
        // Use compareMoodSum for second comparison to distinguish "less happy" and "equal"
        const compareTx = await contract.compareMoodSum(otherAddress);
        await compareTx.wait();
        const encryptedCompare = await contract.getLastMoodSumComparison(otherAddress);
        const compareClear = await fhe.decrypt(contractAddress, encryptedCompare);
        const cmp = Number(compareClear);
        result = cmp === 1 ? "less-happy" : "equal";
      } else {
        result = "equal";
      }

      setComparisonResult(result);
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Comparison failed",
        description: error?.message ?? "Please check your wallet and network.",
        variant: "destructive",
      });
    } finally {
      setIsComparing(false);
    }
  };

  const getComparisonIcon = () => {
    if (comparisonResult === "happier") return <TrendingUp className="w-12 h-12 text-primary" />;
    if (comparisonResult === "less-happy") return <TrendingDown className="w-12 h-12 text-destructive" />;
    return <Minus className="w-12 h-12 text-muted-foreground" />;
  };

  const getComparisonText = () => {
    if (comparisonResult === "happier") return "You're happier! 🎉";
    if (comparisonResult === "less-happy") return "They're happier 😊";
    return "Similar mood levels";
  };

  const getComparisonDescription = () => {
    if (comparisonResult === "happier") 
      return "Based on encrypted mood statistics, your overall mood score is higher.";
    if (comparisonResult === "less-happy") 
      return "Based on encrypted mood statistics, their overall mood score is higher.";
    return "Your mood statistics are comparable to theirs.";
  };

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
              Mood Comparison
            </h1>
            <p className="text-muted-foreground">
              Compare your mood statistics with other users
            </p>
          </div>

          <Card className="p-8 bg-card border-border mb-6">
            <div className="space-y-6">
              <div>
                <Label htmlFor="address" className="text-foreground">
                  Compare with Address
                </Label>
                <Input
                  id="address"
                  placeholder="0x..."
                  value={otherAddress}
                  onChange={(e) => setOtherAddress(e.target.value)}
                  className="bg-secondary border-border font-mono mt-2"
                />
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                  <Lock className="w-3 h-3" />
                  Comparison is performed on encrypted data, then decrypted off-chain
                </p>
              </div>

              <Button
                onClick={handleCompare}
                disabled={isComparing || !otherAddress}
                className="w-full bg-gradient-primary hover:shadow-glow transition-all"
              >
                {isComparing ? "Comparing..." : "Compare Mood"}
              </Button>
            </div>
          </Card>

          {comparisonResult && (
            <Card className="p-8 bg-card border-border">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary/30 mb-4">
                  {getComparisonIcon()}
                </div>
                <h2 className="text-2xl font-bold mb-2 text-foreground">
                  {getComparisonText()}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {getComparisonDescription()}
                </p>

                <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                  <p className="text-xs text-muted-foreground">
                    This comparison used the <code className="px-1 py-0.5 rounded bg-muted text-primary">amIHappierThan()</code> function, 
                    which computes on encrypted mood sums and returns an encrypted boolean. 
                    The result is decrypted off-chain to show you this comparison.
                  </p>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-6 bg-accent/5 border-accent/20 mt-6">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-accent flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-foreground mb-2">Privacy-Preserving Comparison</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Mood comparisons are computed directly on encrypted data using FHE operations. 
                  Neither party's actual mood scores are revealed during the comparison process. 
                  Only the final comparison result (who is happier) is decrypted and shared.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MoodCompare;
