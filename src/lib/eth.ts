import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import { CONF_DIARY_CONTRACT_ADDRESS, SEPOLIA_CHAIN_ID, SEPOLIA_RPC_URL } from "./config";
import { CONF_DIARY_ABI } from "./confDiaryAbi";

type EthereumEventHandler = (...args: any[]) => void;

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: EthereumEventHandler) => void;
  removeListener?: (event: string, handler: EthereumEventHandler) => void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

const SEPOLIA_CHAIN_ID_HEX = `0x${SEPOLIA_CHAIN_ID.toString(16)}`;

function isBrowserEnvironment() {
  return typeof window !== "undefined";
}

function getEthereum(): EthereumProvider {
  if (!isBrowserEnvironment() || !window.ethereum) {
    throw new Error("No Ethereum wallet detected. Please install MetaMask or a compatible wallet extension.");
  }
  return window.ethereum;
}

async function switchToSepolia(ethereum: EthereumProvider) {
  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
    });
  } catch (error: any) {
    if (error?.code === 4902) {
      await ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: SEPOLIA_CHAIN_ID_HEX,
            chainName: "Sepolia",
            rpcUrls: [SEPOLIA_RPC_URL],
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
            nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
          },
        ],
      });
      // 再次尝试切换
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
    } else {
      throw error;
    }
  }
}

async function ensureSepoliaNetwork(provider: BrowserProvider, ethereum: EthereumProvider) {
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
    await switchToSepolia(ethereum);
  }
}

export async function connectWallet() {
  const ethereum = getEthereum();
  const accounts = (await ethereum.request({ method: "eth_requestAccounts" })) as string[];
  const provider = new BrowserProvider(ethereum as any);
  await ensureSepoliaNetwork(provider, ethereum);
  return accounts[0] ?? null;
}

export async function getConnectedAccount() {
  if (!isBrowserEnvironment() || !window.ethereum) {
    return null;
  }
  const accounts = (await window.ethereum.request({ method: "eth_accounts" })) as string[];
  return accounts[0] ?? null;
}

export async function getConfDiaryContract(withSigner: boolean = true) {
  if (withSigner) {
    const ethereum = getEthereum();
    const provider = new BrowserProvider(ethereum as any);
    await ensureSepoliaNetwork(provider, ethereum);
    const signer = await provider.getSigner();
    const contract = new Contract(CONF_DIARY_CONTRACT_ADDRESS, CONF_DIARY_ABI, signer);
    return { provider, signer, contract };
  }

  const provider = new JsonRpcProvider(SEPOLIA_RPC_URL, SEPOLIA_CHAIN_ID);
  const contract = new Contract(CONF_DIARY_CONTRACT_ADDRESS, CONF_DIARY_ABI, provider);
  return { provider, contract };
}
