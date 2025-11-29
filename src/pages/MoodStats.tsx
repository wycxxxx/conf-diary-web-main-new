import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Lock, TrendingUp, Users, BarChart3 } from "lucide-react";
import { getConfDiaryContract } from "@/lib/eth";
import { initializeFHE } from "@/lib/fhe";

interface EncryptedStats {
  encryptedTotal: string;
  encryptedCount: string;
  decryptedAverage?: number | null;
}

const MoodStats = () => {
  const [userStats, setUserStats] = useState<EncryptedStats | null>(null);
  const [globalStats, setGlobalStats] = useState<EncryptedStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        const { contract, signer } = await getConfDiaryContract(true);
        const userAddress = await signer.getAddress();

        const [userSumHandle, userCountHandle] = await contract.getUserMoodStats(userAddress);
        const [globalSumHandle, globalCountHandle] = await contract.getGlobalMoodStats();

        // 仅尝试对用户自己的统计做链下解密，平均值在前端计算
        let decryptedAverage: number | null = null;
        try {
          const fhe = await initializeFHE();
          const contractAddress = await contract.getAddress();

          const userTotal = await fhe.decrypt(contractAddress, userSumHandle);
          const userCount = await fhe.decrypt(contractAddress, userCountHandle);

          const totalNum = Number(userTotal);
          const countNum = Number(userCount);
          decryptedAverage = countNum > 0 ? totalNum / countNum : null;
        } catch (e) {
          // 没有权限或还没有数据时，解密可能失败，静默忽略，只展示加密值
          decryptedAverage = null;
        }

        setUserStats({
          encryptedTotal: String(userSumHandle),
          encryptedCount: String(userCountHandle),
          decryptedAverage,
        });

        setGlobalStats({
          encryptedTotal: String(globalSumHandle),
          encryptedCount: String(globalCountHandle),
          decryptedAverage: null, // 全局统计未对用户授权解密
        });
      } catch (error) {
        console.error("Failed to load mood stats", error);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
              Mood Statistics
            </h1>
            <p className="text-muted-foreground">
              Privacy-preserving mood analytics powered by FHE
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card className="p-6 bg-card border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Your Mood Stats</h3>
                  <p className="text-xs text-muted-foreground">Personal analytics</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                    Encrypted Total Score
                  </p>
                  <div className="p-3 rounded bg-secondary/30 border border-border">
                    <p className="text-xs font-mono break-all text-muted-foreground">
                      {userStats?.encryptedTotal ?? "—"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                    Encrypted Entry Count
                  </p>
                  <div className="p-3 rounded bg-secondary/30 border border-border">
                    <p className="text-xs font-mono break-all text-muted-foreground">
                      {userStats?.encryptedCount ?? "—"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                    Average Mood
                  </p>
                  <div className="p-3 rounded bg-secondary/30 border border-border flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    <p className="text-xs text-muted-foreground">
                      {userStats?.decryptedAverage != null
                        ? `≈ ${userStats.decryptedAverage.toFixed(2)} / 10`
                        : "Calculated off-chain from encrypted totals"}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Global Mood Stats</h3>
                  <p className="text-xs text-muted-foreground">Community analytics</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                    Encrypted Total Score
                  </p>
                  <div className="p-3 rounded bg-secondary/30 border border-border">
                    <p className="text-xs font-mono break-all text-muted-foreground">
                      {globalStats?.encryptedTotal ?? "—"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                    Encrypted Entry Count
                  </p>
                  <div className="p-3 rounded bg-secondary/30 border border-border">
                    <p className="text-xs font-mono break-all text-muted-foreground">
                      {globalStats?.encryptedCount ?? "—"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                    Average Mood
                  </p>
                  <div className="p-3 rounded bg-secondary/30 border border-border flex items-center gap-2">
                    <Lock className="w-4 h-4 text-accent" />
                    <p className="text-xs text-muted-foreground">
                      {"Calculated off-chain from encrypted totals"}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Card className="p-6 bg-primary/5 border-primary/20">
            <div className="flex items-start gap-3">
              <BarChart3 className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-foreground mb-2">About Encrypted Statistics</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  All mood statistics are calculated using Fully Homomorphic Encryption (FHE). 
                  Raw values remain encrypted on-chain and can only be decrypted off-chain by 
                  authorized parties. This ensures complete privacy while still enabling 
                  meaningful statistical analysis and comparisons.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MoodStats;
