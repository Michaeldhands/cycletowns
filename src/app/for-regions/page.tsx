import type { Metadata } from "next";
import Link from "next/link";
import { TopBar } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { loadCatalog } from "@/lib/content";
import { EDITION, inEdition } from "@/lib/edition";

export const metadata: Metadata = {
  title: "For regions",
  description: "How a region funds a Cycletowns edition — and why that never buys a distinction.",
};

/* The commercial side, shown rather than described: what a region buys, what it can never buy, and
   the reporting it gets. Every figure in the sample dashboard is illustrative and labelled so. */

const SAMPLE_ORIGINS: [string, number][] = [["Melbourne", 46], ["Regional Victoria", 18], ["Sydney", 12], ["Interstate, other", 14], ["International", 10]];
const SAMPLE_INTENT: [string, string][] = [["Alpine climbs", "38%"], ["Rail trails", "27%"], ["Gravel", "19%"], ["Mountain bike", "16%"]];

export default async function ForRegions() {
  const c = await loadCatalog();
  const towns = c.towns.filter(inEdition);
  return (
    <>
      <TopBar />
      <div className="sec2" style={{ paddingBottom: 8 }}>
        <div className="in" style={{ maxWidth: 860 }}>
          <div className="kick">For regions and tourism boards</div>
          <div className="h2">Fund an edition. Never a verdict.</div>
          <div className="lead">
            The Michelin Guide is paid for, in part, by the destinations it covers — and keeps its credibility because the
            money decides <i>where</i> inspectors go, never <i>what</i> they find. Cycletowns works the same way.
          </div>
        </div>
      </div>

      <div className="wsec" style={{ maxWidth: 1000, margin: "0 auto" }}>
        <div className="regcols">
          <section>
            <h3>What a region pays for</h3>
            <ul>
              <li><b>Anonymous inspections</b> of the region’s riding towns, on our schedule. Inspectors never deal with the region or its businesses.</li>
              <li><b>Written guide entries</b> for every town selected, with routes, stays and events checked.</li>
              <li><b>Photography</b> of the region’s riding, licensed to the region for its own use.</li>
              <li><b>Publication</b> as an edition of the guide, with launch, newsletter and press.</li>
              <li><b>Reporting</b>: who is reading, from where, and what they plan to ride.</li>
            </ul>
          </section>
          <section>
            <h3>What no one can buy</h3>
            <ul>
              <li>A distinction, or a better one.</li>
              <li>A place in the guide for any town or business.</li>
              <li>Any say in what an entry says.</li>
              <li>Removal of a fair verdict or a rider’s review.</li>
            </ul>
            <p className="regnote">Funding is disclosed on every page of the edition it pays for.</p>
          </section>
        </div>
      </div>

      <div className="wsec" style={{ maxWidth: 1000, margin: "0 auto" }}>
        <div className="dash" aria-label="Sample edition dashboard">
          <div className="dashhead">
            <div>
              <div className="kick" style={{ textAlign: "left" }}>Sample edition dashboard</div>
              <h3>{EDITION.title}</h3>
            </div>
            <span className="dashflag">Illustrative figures — not real data</span>
          </div>
          <div className="dashkpis">
            <div><b>{towns.length}</b><span>towns in the edition</span></div>
            <div><b>12,400</b><span>readers this quarter</span></div>
            <div><b>2,150</b><span>trips planned to the region</span></div>
            <div><b>860</b><span>towns saved to riders’ lists</span></div>
          </div>
          <div className="dashcols">
            <div>
              <h4>Where readers come from</h4>
              {SAMPLE_ORIGINS.map(([k, v]) => (
                <div className="dashbar" key={k}>
                  <span>{k}</span>
                  <i><em style={{ width: `${v * 2}%` }} /></i>
                  <b>{v}%</b>
                </div>
              ))}
            </div>
            <div>
              <h4>What they plan to ride</h4>
              {SAMPLE_INTENT.map(([k, v]) => (
                <div className="dashrow" key={k}><span>{k}</span><b>{v}</b></div>
              ))}
              <h4 style={{ marginTop: 16 }}>Towns in the edition</h4>
              {towns.map((t) => (
                <div className="dashrow" key={t.id}><span>{t.name}</span><Link href={`/towns/${t.id}`}>Entry ›</Link></div>
              ))}
            </div>
          </div>
          <p className="dashfine">
            Live reporting today covers riders saving towns, reviews and events. Origin and trip-planning reports are built
            as the first edition launches.
          </p>
        </div>
      </div>

      <div className="wsec" style={{ textAlign: "center", paddingBottom: 44 }}>
        <Link href="/contact?about=a%20regional%20edition" className="lk-coral big">Talk to us about an edition</Link>
      </div>
      <Footer />
    </>
  );
}
