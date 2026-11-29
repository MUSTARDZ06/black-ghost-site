import { Ghost } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.05] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 text-xs text-zinc-600 sm:flex-row sm:px-8">
        <div className="flex items-center gap-2">
          <Ghost className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span className="font-display tracking-[0.3em]">BLACK GHOST</span>
        </div>
        <p>Directed by imagination. Rendered in the dark.</p>
        <div className="flex gap-5">
          <Link href="/studio" className="hover:text-white">Studio</Link>
          <Link href="/#pricing" className="hover:text-white">Pricing</Link>
        </div>
      </div>
    </footer>
  );
}
