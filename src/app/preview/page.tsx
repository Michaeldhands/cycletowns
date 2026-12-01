import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Investor preview", robots: { index: false, follow: false } };

export default async function Preview({ searchParams }: PageProps<"/preview">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") ? sp.next : "/";
  const wrong = sp.wrong === "1";
  return (
    <main className="holding">
      <div className="holdin">
        <Link href="/" aria-label="Cycletowns"><Logo h={34} /></Link>
        <div className="holdk">Investor preview</div>
        <h1>The guide, as it will be.</h1>
        <p>This preview is private. Enter the password you were given.</p>
        <form method="post" action="/api/preview" className="holdform">
          <input type="hidden" name="next" value={next} />
          <input type="password" name="password" placeholder="Password" autoComplete="current-password" required autoFocus aria-label="Password" />
          <button type="submit" className="lk-coral big">Enter</button>
        </form>
        {wrong && <p className="holderr">That password didn’t match. Try again, or ask whoever sent you the link.</p>}
        <p className="holdfine"><Link href="/">‹ Back to cycletowns.com</Link></p>
      </div>
    </main>
  );
}
