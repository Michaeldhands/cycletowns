import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Subscribe } from "@/components/Subscribe";
import { Wheels } from "@/components/Distinction";

export const metadata: Metadata = {
  title: { absolute: "Cycletowns — the independent guide to the world’s best cycling towns" },
  description: "An independent guide to the world’s best cycling towns, judged by anonymous inspectors who pay their own way. Launching in Victoria.",
};

/* The public face of cycletowns.com while the guide is in private preview. One idea, one action. */
export default function Welcome() {
  return (
    <main className="holding" id="holding">
      <div className="holdin">
        <Logo h={40} />
        <div className="holdwheels"><Wheels level={3} size={22} /></div>
        <h1>The independent guide to the world’s best cycling towns.</h1>
        <p>
          Towns judged by inspectors who ride unannounced and pay their own way. No town, business or brand can buy a place
          in the guide. The first edition is Victoria.
        </p>
        <div className="holdsub">
          <div className="holdk">Be first to read it</div>
          <Subscribe source="welcome" />
        </div>
        <p className="holdfine">
          <Link href="/preview">Investor preview</Link> · <Link href="/contact">Contact</Link> · <Link href="/privacy">Privacy</Link> ·{" "}
          <Link href="/terms">Terms</Link>
        </p>
        <p className="holdfine">© {new Date().getFullYear()} Cycletowns™ · A Sport2040 project · ABN 73 680 648 855</p>
      </div>
    </main>
  );
}
