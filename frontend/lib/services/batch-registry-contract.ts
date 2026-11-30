import { TransactionStatus, type Address, type TransactionHash } from "genlayer-js/types";
import { getGenLayerClient, BATCH_REGISTRY_ADDRESS } from "@/lib/genlayer/client";

// On-chain shape returned by BatchRegistry.get_batches (contracts/BatchRegistry.py)
export type RegistryEntry = {
  address: string;
  repo: string;
  registrar: string;
};

/**
 * Typed wrapper for the shared on-chain BatchRegistry — the discovery index of
 * deployed ReviewBatch contracts. No-ops gracefully when no registry address is
 * configured, so the UI still works (falling back to the local registry).
 */
export const batchRegistryContract = {
  isConfigured(): boolean {
    return BATCH_REGISTRY_ADDRESS !== "";
  },

  /** All batches registered on-chain, newest last. Returns [] if unavailable. */
  async getBatches(): Promise<RegistryEntry[]> {
    if (!BATCH_REGISTRY_ADDRESS) return [];
    try {
      const client = getGenLayerClient();
      const raw = await client.readContract({
        address: BATCH_REGISTRY_ADDRESS as Address,
        functionName: "get_batches",
        args: [],
      });
      return JSON.parse(raw as string) as RegistryEntry[];
    } catch {
      return [];
    }
  },

  /** Register a deployed batch so others can discover it. Best-effort. */
  async register(batchAddress: string, repo: string): Promise<TransactionHash | null> {
    if (!BATCH_REGISTRY_ADDRESS) return null;
    const client = getGenLayerClient();
    const hash = await client.writeContract({
      address: BATCH_REGISTRY_ADDRESS as Address,
      functionName: "register",
      args: [batchAddress, repo],
      value: BigInt(0),
    });
    await client.waitForTransactionReceipt({ hash, status: TransactionStatus.ACCEPTED });
    return hash;
  },
};
