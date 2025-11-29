import { createInstance, initSDK, SepoliaConfig as DefaultSepoliaConfig } from "@zama-fhe/relayer-sdk/web";
import { hexlify } from "ethers";
import { SEPOLIA_RPC_URL } from "./config";

const resolvedConfig = {
  ...DefaultSepoliaConfig,
  network: SEPOLIA_RPC_URL,
  relayerUrl: import.meta.env.VITE_FHE_RELAYER_URL ?? DefaultSepoliaConfig.relayerUrl,
};

type RawFheInstance = Awaited<ReturnType<typeof createInstance>>;

type FheInstance = RawFheInstance & {
  decrypt: (contractAddress: string, handle: string | bigint | Uint8Array) => Promise<any>;
};

let fheInstance: FheInstance | null = null;
let initPromise: Promise<FheInstance> | null = null;

const normalizeHandle = (handle: string | bigint | Uint8Array) => {
  if (typeof handle === "string") {
    return handle.startsWith("0x") ? handle : `0x${handle}`;
  }
  return hexlify(handle as any);
};

/**
 * Lazy initialization of FHE instance:
 * - Only load WASM when encryption/decryption is actually needed
 * - Reuse the same instance across the entire application
 */
export async function initializeFHE(): Promise<FheInstance> {
  if (fheInstance) return fheInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    await initSDK();
    const instance = await createInstance(resolvedConfig);
    const enhanced: FheInstance = {
      ...instance,
      async decrypt(_contractAddress: string, handle: string | bigint | Uint8Array) {
        const normalized = normalizeHandle(handle);
        const { clearValues } = await instance.publicDecrypt([normalized]);
        if (clearValues[normalized] !== undefined) {
          return clearValues[normalized];
        }
        const fallback = Object.values(clearValues)[0];
        return fallback;
      },
    };
    fheInstance = enhanced;
    return enhanced;
  })();

  return initPromise;
}


