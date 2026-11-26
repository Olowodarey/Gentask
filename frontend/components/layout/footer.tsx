import Link from "next/link";
import { Github } from "lucide-react";

const REPO = "https://github.com/Olowodarey/Gentask";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/95">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold leading-6 text-foreground">Product</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/explore" className="text-sm text-muted-foreground hover:text-primary">Explore batches</Link></li>
              <li><Link href="/batches" className="text-sm text-muted-foreground hover:text-primary">Browse batches</Link></li>
              <li><Link href="/batches/create" className="text-sm text-muted-foreground hover:text-primary">Create a batch</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold leading-6 text-foreground">Developers</h3>
            <ul className="mt-4 space-y-2">
              <li><a href={REPO} className="text-sm text-muted-foreground hover:text-primary">GitHub repo</a></li>
              <li><a href={`${REPO}/blob/main/contracts/ReviewBatch.py`} className="text-sm text-muted-foreground hover:text-primary">The contract</a></li>
              <li><a href="https://genlayer.com" className="text-sm text-muted-foreground hover:text-primary">GenLayer</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold leading-6 text-foreground">About</h3>
            <p className="mt-4 text-sm text-muted-foreground">
              Paid, AI-judged code review. Maintainers reward the best pull request; GenLayer&apos;s
              validators pick the winner by consensus.
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">&copy; 2026 Gentask. Powered by GenLayer. Open source under MIT license.</p>
          <a href={REPO} className="text-muted-foreground hover:text-primary" aria-label="GitHub">
            <Github className="h-5 w-5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
