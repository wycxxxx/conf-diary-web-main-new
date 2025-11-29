import { useCallback, useEffect, useState } from "react";
import { Lock, FileText, TrendingUp, BarChart3, Info } from "lucide-react";
import { connectWallet, getConnectedAccount } from "@/lib/eth";
import { useToast } from "@/hooks/use-toast";
import { NavLink } from "./NavLink";
import { Button } from "./ui/button";

const shortenAddress = (address: string) =>
  `${address.slice(0, 6)}...${address.slice(-4)}`;

const Navbar = () => {
  const { toast } = useToast();
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const syncAccount = async () => {
      try {
        const currentAccount = await getConnectedAccount();
        if (mounted) {
          setAccount(currentAccount);
        }
      } catch (error) {
        console.error("Failed to fetch connected account", error);
      }
    };

    void syncAccount();

    if (typeof window !== "undefined" && window.ethereum?.on) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (mounted) {
          setAccount(accounts[0] ?? null);
        }
      };
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      return () => {
        mounted = false;
        window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged);
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  const handleConnect = useCallback(async () => {
    try {
      setIsConnecting(true);
      const walletAddress = await connectWallet();
      if (walletAddress) {
        setAccount(walletAddress);
        toast({
          title: "Wallet Connected",
          description: `${shortenAddress(walletAddress)} connected to Sepolia`,
        });
      }
    } catch (error: any) {
      console.error("Failed to connect wallet", error);
      toast({
        title: "Failed to Connect Wallet",
        description: error?.message ?? "Please ensure your wallet is installed and unlocked.",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  }, [toast]);

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex items-center gap-2 text-xl font-mono font-semibold">
            <Lock className="w-5 h-5 text-primary" />
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              ConfDiary
            </span>
          </NavLink>

          <div className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-secondary"
            >
              <FileText className="w-4 h-4 inline-block mr-2" />
              Timeline
            </NavLink>
            <NavLink
              to="/create"
              className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-secondary"
            >
              Create Entry
            </NavLink>
            <NavLink
              to="/my-entries"
              className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-secondary"
            >
              My Entries
            </NavLink>
            <NavLink
              to="/mood-stats"
              className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-secondary"
            >
              <BarChart3 className="w-4 h-4 inline-block mr-2" />
              Mood Stats
            </NavLink>
            <NavLink
              to="/mood-compare"
              className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-secondary"
            >
              <TrendingUp className="w-4 h-4 inline-block mr-2" />
              Compare
            </NavLink>
            <NavLink
              to="/privacy"
              className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-secondary"
            >
              <Info className="w-4 h-4 inline-block mr-2" />
              Privacy
            </NavLink>
          </div>

          <Button
            variant="default"
            size="sm"
            className="bg-gradient-primary hover:shadow-glow transition-all"
            onClick={handleConnect}
            disabled={isConnecting}
          >
            {account
              ? shortenAddress(account)
              : isConnecting
                ? "Connecting..."
                : "Connect Wallet"}
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
