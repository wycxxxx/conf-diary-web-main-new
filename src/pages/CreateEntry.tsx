import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Lock, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getConfDiaryContract } from "@/lib/eth";
import { initializeFHE } from "@/lib/fhe";
import { getAddress, hexlify, id } from "ethers";

const CreateEntry = () => {
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [mood, setMood] = useState([5]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!content.trim() || !author.trim()) {
        toast({
          title: "Invalid input",
          description: "Author and content are required.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      const { contract, signer } = await getConfDiaryContract(true);
      const userAddress = await signer.getAddress();
      const contractAddress = getAddress(await contract.getAddress()) as `0x${string}`;

      // 1. Initialize FHE instance
      const fhe = await initializeFHE();

      // 2. Calculate keccak256 hash of content and author (encrypt as uint256)
      const contentHashHex = id(content); // 0x...
      const authorHashHex = id(author);

      const contentHashBigInt = BigInt(contentHashHex);
      const authorHashBigInt = BigInt(authorHashHex);

      const moodValue = mood[0];

      // 3. Create encrypted input (in contract parameter order: contentHash, authorHash, mood)
      const input = fhe.createEncryptedInput(contractAddress, userAddress);
      input.add256(contentHashBigInt);
      input.add256(authorHashBigInt);
      input.add8(moodValue);

      const { handles, inputProof } = await input.encrypt();

      // Convert handles and proof to 0x.. hex strings for contract call
      const encryptedContentHash = hexlify(handles[0]);
      const encryptedAuthorHash = hexlify(handles[1]);
      const encryptedMood = hexlify(handles[2]);
      const proofHex = hexlify(inputProof);

      const tx = await contract.createDiaryEntry(
        encryptedContentHash,
        encryptedAuthorHash,
        encryptedMood,
        proofHex,
        proofHex,
        proofHex,
      );
      await tx.wait();

      toast({
        title: "Entry Created Successfully",
        description: "Your diary entry has been encrypted and stored on-chain.",
      });

      setContent("");
      setAuthor("");
      setMood([5]);
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Failed to create entry",
        description: error?.message ?? "Please check your wallet and network.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const moodEmojis = ["😢", "😟", "😐", "🙂", "😊", "😄", "🤩", "😍", "🥳", "🤗"];

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
              Create Diary Entry
            </h1>
            <p className="text-muted-foreground">
              Your thoughts, encrypted and stored on-chain
            </p>
          </div>

          <Card className="p-8 bg-card border-border">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="author" className="text-foreground">
                  Author Identifier
                </Label>
                <Input
                  id="author"
                  placeholder="Your username or identifier"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  required
                  className="bg-secondary border-border"
                />
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <Lock className="w-3 h-3" />
                  Will be hashed and encrypted before storage
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content" className="text-foreground">
                  Diary Content
                </Label>
                <Textarea
                  id="content"
                  placeholder="Write your thoughts here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={8}
                  className="bg-secondary border-border resize-none"
                />
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <Lock className="w-3 h-3" />
                  Content encrypted with FHE before blockchain submission
                </p>
              </div>

              <div className="space-y-4">
                <Label className="text-foreground">
                  Mood Rating: {mood[0]}/10
                </Label>
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{moodEmojis[mood[0] - 1]}</span>
                  <Slider
                    value={mood}
                    onValueChange={setMood}
                    min={1}
                    max={10}
                    step={1}
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <Lock className="w-3 h-3" />
                  Mood value encrypted for privacy-preserving statistics
                </p>
              </div>

              <div className="pt-4 border-t border-border">
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-gradient-primary hover:shadow-glow transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <Lock className="w-4 h-4 mr-2 animate-pulse" />
                      Encrypting & Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Create Encrypted Entry
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Card>

          <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-sm text-muted-foreground">
              <strong className="text-primary">Privacy Notice:</strong> All data is encrypted 
              using Fully Homomorphic Encryption (FHE) before being stored on-chain. Only you 
              and authorized parties can decrypt and read the content.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateEntry;
