export const CONF_DIARY_CONTRACT_ADDRESS =
  (import.meta.env.VITE_CONF_DIARY_ADDRESS as `0x${string}` | undefined) ?? "0x0000000000000000000000000000000000000000";

// 默认使用 Sepolia，方便和 FHE 指南保持一致
export const SEPOLIA_CHAIN_ID =
  Number(import.meta.env.VITE_SEPOLIA_CHAIN_ID ?? "11155111");

export const SEPOLIA_RPC_URL =
  import.meta.env.VITE_SEPOLIA_RPC_URL ?? "https://ethereum-sepolia-rpc.publicnode.com";


