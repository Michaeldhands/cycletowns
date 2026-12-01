import { Wheels } from "@/components/Distinction";
import { DISTINCTIONS, type Level } from "@/lib/distinctions";
import { SAMPLE_NOTE, type Inspection as InspectionData, type Stay } from "@/lib/edition";

/* The guide entry: what an inspector writes after riding a town. This is the product — the
   written verdict — so it comes first on the page, set like a guide, not a dashboard.
   Every entry here is a labelled sample until a real inspection replaces it. */

export function Inspection({ town, level, insp, stays }: { town: string; level: Level; insp: InspectionData; stays?: Stay[] }) {
  return (
    <section className="wsec entry" aria-labelledby="entry-h">
      <div className="entrysample" role="note">
        <b>Sample entry.</b> {SAMPLE_NOTE}
      </div>
      <div className="entrygrid">
        <div className="entrymain">
          <div className="entryk">
            <Wheels level={level} size={15} />
            <span>{DISTINCTIONS[level].name}{level > 0 ? ` · ${DISTINCTIONS[level].short}` : ""}</span>
          </div>
          <h2 id="entry-h" className="entryverdict">{insp.verdict}</h2>
          {insp.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <div className="entrysig">The Cycletowns inspectors · {town}</div>
        </div>
        <aside className="entryside">
          <div className="entrybox">
            <h3>Ride this first</h3>
            <ol>
              {insp.rideFirst.map((r) => (
                <li key={r.n}>
                  <b>{r.n}</b>
                  <span>{r.facts}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="entrybox">
            <h3>Where riders stay</h3>
            {stays && stays.length > 0 ? (
              <ul>
                {stays.map((s) => (
                  <li key={s.n}>
                    <b>{s.n}</b>
                    <span>{s.facts.join(" · ")}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="entrynone">No stay we could find publishes secure bike storage yet. It is the first thing an inspector checks.</p>
            )}
            <p className="entryfine">From each venue’s published details — to be checked in person.</p>
          </div>
          {insp.goodToKnow.length > 0 && (
            <div className="entrybox">
              <h3>Good to know</h3>
              <ul>
                {insp.goodToKnow.map((g) => (
                  <li key={g}><span>{g}</span></li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
      <details className="entrysrc">
        <summary>Sources for this entry</summary>
        <ul>
          {insp.sources.map((s) => (
            <li key={s.url}><a href={s.url} target="_blank" rel="noopener nofollow">{s.label}</a></li>
          ))}
          {(stays || []).filter((s) => s.src).map((s) => (
            <li key={s.n + "src"}>{s.n}: <a href={s.src!.url} target="_blank" rel="noopener nofollow">{s.src!.label}</a></li>
          ))}
        </ul>
      </details>
    </section>
  );
}
