import type { Metadata } from "next";
import Link from "next/link";
import { TopBar } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { RankTable } from "@/components/RankTable";
import { placeLine } from "@/lib/towns";
import { loadCatalog, rankTowns } from "@/lib/content";
import { EDITION, inEdition } from "@/lib/edition";
import { homeOrder } from "@/lib/distinctions";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "The guide — the Victoria edition",
  description: "The Cycletowns guide to Victoria, by distinction: worth a ride, worth a weekend, worth the trip.",
};

/* The guide is published one edition at a time, the way Michelin publishes a city. Towns outside
   the edition are the roadmap: researched, not yet judged. */
export default async function RankingsPage() {
  const c = await loadCatalog();
  const edition = rankTowns(c).filter(inEdition);
  const radar = c.lite.filter(inEdition);
  const next = c.towns.filter((t) => !inEdition(t)).sort(homeOrder);
  const australia = next.filter((t) => t.country === "Australia");
  const world = next.filter((t) => t.country !== "Australia");
  return (
    <>
      <TopBar />
      <div className="sec2" id="rankings">
        <div className="in">
          <div className="kick">The guide · {EDITION.title}</div>
          <div className="h2">The best places to ride in {EDITION.name}</div>
          <div className="lead">
            {edition.length} towns selected for the first edition. Each carries a distinction — our verdict on whether the
            riding is worth a ride, a weekend, or the trip itself.
          </div>
          <div className="rankmeta">
            Distinctions are ours alone. No town, business or partner can pay for one, and rider reviews sit beside them
            rather than changing them. Until a town has been inspected in person, its distinction is marked{" "}
            <b>provisional</b>. <Link href="/how-rankings-work" style={{ color: "inherit" }}>How the guide works ›</Link>
          </div>
          <RankTable full={edition} lite={radar} scopes={false} liteTitle={`Next in ${EDITION.name}`} />

          <section className="roadmap">
            <h3>Where the guide goes next</h3>
            <p>
              Towns we have researched but not yet judged. Each joins the guide when its edition is published — the rest of
              Australia first, then the world.
            </p>
            <div className="roadcols">
              <div>
                <div className="roadk">Australia</div>
                <ul>{australia.map((t) => <li key={t.id}><Link href={`/towns/${t.id}`}>{t.name}</Link> <span>{placeLine(t.region, t.country)}</span></li>)}</ul>
              </div>
              <div>
                <div className="roadk">The world</div>
                <ul>{world.map((t) => <li key={t.id}><Link href={`/towns/${t.id}`}>{t.name}</Link> <span>{placeLine(t.region, t.country)}</span></li>)}</ul>
              </div>
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </>
  );
}
