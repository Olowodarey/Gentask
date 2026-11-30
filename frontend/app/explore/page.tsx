"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { staggerContainer, fadeInUp } from "@/lib/utils/animation";
import { listBatches } from "@/lib/genlayer/batch-registry";
import { batchRegistryContract } from "@/lib/services/batch-registry-contract";
import { DEMO_BATCH_ADDRESS, NETWORK_LABEL, NETWORK } from "@/lib/genlayer/client";
import { formatAddress } from "@/lib/utils/format";
import { Plus, ArrowRight, Trophy, Code2 } from "lucide-react";

type BatchRow = { address: string; repo: string; onchain: boolean };

export default function ExplorePage() {
  const router = useRouter();
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [addr, setAddr] = useState("");

  useEffect(() => {
    // Local (this browser) batches, shown immediately.
    const local: BatchRow[] = listBatches().map((b) => ({
      address: b.address,
      repo: b.repo,
      onchain: false,
    }));
    setBatches(local);

    // Then merge in on-chain registry batches (discoverable by everyone).
    void batchRegistryContract.getBatches().then((rows) => {
      if (rows.length === 0) return;
      const byAddr = new Map<string, BatchRow>();
      for (const b of local) byAddr.set(b.address.toLowerCase(), b);
      for (const r of rows) {
        byAddr.set(r.address.toLowerCase(), { address: r.address, repo: r.repo, onchain: true });
      }
      setBatches([...byAddr.values()]);
    });
  }, []);

  const open = () => {
    const a = addr.trim();
    if (/^0x[a-fA-F0-9]{40}$/.test(a)) router.push(`/batches/${a}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible">
        <motion.div variants={fadeInUp} className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Explore review batches</h1>
            <p className="mt-2 text-muted-foreground">
              Live on {NETWORK_LABEL[NETWORK]}. Open the demo batch, or deploy your own.
            </p>
          </div>
          <Button asChild>
            <Link href="/batches/create">
              <Plus className="mr-2 h-4 w-4" /> Create
            </Link>
          </Button>
        </motion.div>

        {/* Featured live batch — real, judged, on-chain */}
        <motion.div variants={fadeInUp} className="mt-8">
          <Link href={`/batches/${DEMO_BATCH_ADDRESS}`}>
            <Card className="border-primary/40 bg-primary/5 transition-colors hover:border-primary/70">
              <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">Live demo — Olowodarey/gentask-demo</p>
                      <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-medium text-green-500">
                        judged
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      A real batch deployed on GenLayer: 3 PRs gated on live GitHub data, ranked by
                      validator consensus, with an on-chain payout plan.
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {formatAddress(DEMO_BATCH_ADDRESS)}
                    </p>
                  </div>
                </div>
                <Button variant="outline" className="shrink-0">
                  Open <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Open any batch by address */}
        <motion.div variants={fadeInUp} className="mt-6 flex gap-2">
          <Input
            placeholder="Open a batch by contract address (0x…)"
            value={addr}
            onChange={(e) => setAddr(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && open()}
            className="font-mono"
          />
          <Button variant="outline" onClick={open}>
            Open
          </Button>
        </motion.div>

        {/* Batches — discovered on-chain via the registry, plus this browser's */}
        <motion.div variants={fadeInUp} className="mt-8">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">Batches</h2>
          {batches.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-10 text-center">
              <Code2 className="mx-auto mb-3 h-6 w-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No batches yet. Deploy one and it&apos;ll show up here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {batches.map((b) => (
                <Link key={b.address} href={`/batches/${b.address}`}>
                  <Card className="transition-colors hover:border-primary/50">
                    <CardContent className="flex items-center justify-between py-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono font-medium">{b.repo}</p>
                          {b.onchain && (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                              on-chain
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-xs text-muted-foreground">
                          {formatAddress(b.address)}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
