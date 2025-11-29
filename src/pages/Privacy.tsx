import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Lock, Shield, Key, Database, Unlock } from "lucide-react";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-gradient-dark">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
              Privacy & Decryption
            </h1>
            <p className="text-muted-foreground">
              Understanding how ConfDiary protects your data
            </p>
          </div>

          <div className="space-y-6">
            <Card className="p-8 bg-card border-border">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-3 text-foreground">
                    Fully Homomorphic Encryption (FHE)
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    ConfDiary uses Fully Homomorphic Encryption to protect your diary entries. 
                    This advanced cryptographic technique allows computations to be performed on 
                    encrypted data without ever decrypting it. Your diary content, author identity, 
                    and mood ratings are all encrypted before being stored on the blockchain.
                  </p>
                  <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Key benefit:</strong> Even the blockchain 
                      validators and other network participants cannot read your private diary entries. 
                      Only you and parties you authorize can decrypt the data.
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-8 bg-card border-border">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Database className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-3 text-foreground">
                    What Data is Encrypted?
                  </h2>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Diary Content</h3>
                        <p className="text-sm text-muted-foreground">
                          Your complete diary entry text is encrypted as <code className="px-1 py-0.5 rounded bg-muted text-primary">encryptedContentHash</code>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Author Identity</h3>
                        <p className="text-sm text-muted-foreground">
                          Your username or identifier is encrypted as <code className="px-1 py-0.5 rounded bg-muted text-primary">encryptedAuthorHash</code>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Mood Rating</h3>
                        <p className="text-sm text-muted-foreground">
                          Your mood score (1-10) is encrypted as <code className="px-1 py-0.5 rounded bg-muted text-primary">encryptedMood</code>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Like Interactions</h3>
                        <p className="text-sm text-muted-foreground">
                          Who liked an entry is encrypted to preserve anonymity
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-8 bg-card border-border">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Unlock className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-3 text-foreground">
                    How Decryption Works
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    When you click "Request Decryption", the smart contract logs your decryption 
                    request on-chain. However, the actual decryption happens off-chain using:
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Key className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">FHE SDK</h3>
                        <p className="text-sm text-muted-foreground">
                          Browser-based or local SDK that uses your private keys to decrypt data
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <Key className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Authorized Services</h3>
                        <p className="text-sm text-muted-foreground">
                          Trusted backend services that you've granted decryption permissions to
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <Key className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Wallet Integration</h3>
                        <p className="text-sm text-muted-foreground">
                          Future wallet extensions may handle FHE decryption directly
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-primary/5 border-primary/20">
              <h3 className="font-semibold text-foreground mb-3">Key Takeaways</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>All sensitive data is encrypted before touching the blockchain</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Smart contracts can compute on encrypted data without seeing the plaintext</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Decryption happens off-chain using your private keys</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>You control who can decrypt and view your diary entries</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Statistics and comparisons work without revealing individual values</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
