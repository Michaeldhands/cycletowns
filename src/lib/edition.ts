import editionJson from "@/data/edition.json";
import type { Geo, Place, Town, WhenInfo } from "@/lib/towns";

/* The Victoria edition.

   Like a Michelin city guide, the demo publishes one region in full and treats the rest of the
   world as the roadmap. This file holds the edition's sample entries — written to show what a
   finished, inspected entry reads like — and the towns that only exist in the edition.

   Every sample is labelled as a sample wherever it appears. Facts come from the sources listed
   with each entry; nothing here has been inspected in person yet. */

export type Stay = { n: string; facts: string[]; src?: { label: string; url: string } };
export type Inspection = {
  verdict: string;
  body: string[];
  rideFirst: { n: string; facts: string }[];
  goodToKnow: string[];
  sources: { label: string; url: string }[];
};
type EditionTown = {
  distinction?: number;
  town?: Omit<Town, "scoreDims"> & { scoreDims: Town["scoreDims"] };
  geo?: Geo;
  when?: WhenInfo;
  shops?: Place[];
  stays?: Stay[];
  inspection?: Inspection;
};

const E = editionJson as unknown as { edition: { id: string; name: string; title: string }; note: string; towns: Record<string, EditionTown> };

export const EDITION = E.edition;
export const SAMPLE_NOTE = E.note;

/** Is this town part of the edition being published? */
export const inEdition = (t: { region: string; country: string }) => t.country === "Australia" && /victoria/i.test(t.region);

export const inspectionFor = (id: string): Inspection | undefined => E.towns[id]?.inspection;
export const staysFor = (id: string): Stay[] | undefined => E.towns[id]?.stays;

/** Fold the edition into a catalog: add edition-only towns, and apply the edition's distinctions and checked shop lists. */
export function applyEdition<C extends { towns: Town[]; lite: { slug: string; name: string }[]; geo: Record<string, Geo>; when: Record<string, WhenInfo> }>(c: C): C {
  const towns = c.towns.map((t) => {
    const e = E.towns[t.id];
    if (!e) return t;
    return { ...t, distinction: e.distinction ?? t.distinction, shops: e.shops ?? t.shops };
  });
  const geo = { ...c.geo }, when = { ...c.when };
  for (const [id, e] of Object.entries(E.towns)) {
    if (!e.town || towns.some((t) => t.id === id)) continue;
    towns.push({ ...e.town, distinction: e.distinction } as Town);
    if (e.geo) geo[id] = e.geo;
    if (e.when) when[id] = e.when;
  }
  const ids = new Set(towns.map((t) => t.id));
  return { ...c, towns, geo, when, lite: c.lite.filter((l) => !ids.has(l.slug)) };
}
