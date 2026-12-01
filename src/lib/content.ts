/* Town, place, race and article content — read from the database, with the bundled launch data as a fallback
   so the site still builds and renders if Supabase is unreachable. */
import { hasSupabase, supabasePublic } from "@/lib/supabase/server";
import { LITE_TOWNS, RACES, TOWNS, TOWN_GEO, TOWN_SEEDO, TOWN_WHEN, slugify, type LiteTown, type Race, type SeeDo, type Town, type WhenInfo } from "@/lib/towns";
import { ARTICLES, type Article } from "@/lib/news";
import { type TownScore } from "@/lib/reviews-types";
import { guideOrder } from "@/lib/distinctions";
import { applyEdition } from "@/lib/edition";

export type TownRow = {
  id: string; name: string; region: string; country: string; flag: string; currency: string; status: "full" | "radar" | "hidden";
  editorial_score: number | null; editorial_dims: Town["scoreDims"] | null; photo: string | null; gallery: string[]; tags: string[]; personas: string[];
  blurb: string; lat: number | null; lng: number | null; when_info: WhenInfo | null; see_do: SeeDo[] | null;
  distinction?: number | null; distinction_status?: "provisional" | "inspected" | null; inspected_at?: string | null;
};
export type PlaceRow = {
  id: string; town_id: string; kind: "cafe" | "shop" | "route" | "stay" | "thing"; name: string; note: string; editorial_rating: number | null;
  hire: boolean; price: number | null; discipline: string | null; km: number | null; vert: number | null; lat: number | null; lng: number | null; sort: number;
};
export type RaceRow = { id: string; town_id: string; kind: Race["kind"]; badge: string; name: string; series: string | null; km: number | null; vert: number | null; race_date: string | null; status: string | null; discipline: string | null; note: string | null; sort: number };
export type ArticleRow = { id: string; slug: string; title: string; dek: string; body: string; kind: string | null; series: string | null; episode: number | null; town_id: string | null; image_kind: string; image_url: string | null; published: boolean; published_at: string | null; created_at: string };

const BUNDLED_PHOTO: Record<string, string | undefined> = Object.fromEntries(TOWNS.map((t) => [t.id, t.photo]));
const BUNDLED_GALLERY: Record<string, string[] | undefined> = Object.fromEntries(TOWNS.map((t) => [t.id, t.gallery]));

const toPlace = (p: PlaceRow, verified?: Set<string>) => ({
  n: p.name, s: Number(p.editorial_rating ?? 0), note: p.note, hire: p.hire,
  price: p.price ?? undefined, km: p.km ?? undefined, vert: p.vert ?? undefined,
  verified: verified?.has(p.id) || undefined,
});

/** Convert a DB town + its places into the Town shape the components use. */
export function rowToTown(t: TownRow, places: PlaceRow[], verified?: Set<string>): Town {
  const mine = places.filter((p) => p.town_id === t.id).sort((a, b) => a.sort - b.sort);
  return {
    id: t.id, name: t.name, region: t.region, country: t.country, flag: t.flag, cur: t.currency || "$",
    // The bundled data carries a researched, credited photo for every launch town. A database row
    // that lost its photo used to fall through to the same stock rider on every card — four of the
    // top eight towns wore one picture — so fall back to the bundled photo first.
    score: Number(t.editorial_score ?? 4), photo: t.photo ?? BUNDLED_PHOTO[t.id], gallery: t.gallery?.length ? t.gallery : BUNDLED_GALLERY[t.id] || [], tags: t.tags || [], personas: t.personas || [],
    blurb: t.blurb || "", scoreDims: t.editorial_dims || { cafes: 4, routes: 4, safety: 4, climbs: 4, storage: 4 },
    distinction: t.distinction ?? undefined, distinctionStatus: t.distinction_status ?? undefined, inspectedAt: t.inspected_at ?? undefined,
    cafes: mine.filter((p) => p.kind === "cafe").map((p) => toPlace(p, verified)),
    shops: mine.filter((p) => p.kind === "shop").map((p) => toPlace(p, verified)),
    routes: mine.filter((p) => p.kind === "route").map((p) => toPlace(p, verified)),
    book: mine.filter((p) => p.kind === "stay").map((p) => ({ type: "Stay", name: p.name, price: Number(p.price ?? 0) })),
  };
}

export type Catalog = {
  towns: Town[];                       // full guides, DB order
  lite: LiteTown[];                    // radar towns
  geo: Record<string, { lat: number; lng: number }>;
  when: Record<string, WhenInfo>;
  seeDo: Record<string, SeeDo[]>;
  races: Record<string, Race[]>;
  source: "db" | "bundled";
};

/** A preview town that is also a full guide (Chiang Mai was both) shows up twice on the leaderboard. */
const withoutFull = (lite: LiteTown[], full: Town[]): LiteTown[] => {
  const taken = new Set(full.flatMap((t) => [t.id, slugify(t.name)]));
  return lite.filter((l) => !taken.has(l.slug) && !taken.has(slugify(l.name)));
};

const bundled = (): Catalog => applyEdition({ towns: TOWNS, lite: withoutFull(LITE_TOWNS, TOWNS), geo: TOWN_GEO, when: TOWN_WHEN, seeDo: TOWN_SEEDO, races: RACES, source: "bundled" });

/** Everything needed to render town lists and guides. One query set per request; pages cache via `revalidate`. */
export async function loadCatalog(): Promise<Catalog> {
  if (!hasSupabase()) return bundled();
  const sb = supabasePublic();
  const [{ data: towns }, { data: places }, { data: races }, { data: verifiedRows }] = await Promise.all([
    sb.from("towns").select("*").neq("status", "hidden").order("editorial_score", { ascending: false }),
    sb.from("places").select("*"),
    sb.from("races").select("*").order("sort"),
    sb.from("verified_places").select("place_id"),
  ]);
  const verified = new Set(((verifiedRows as { place_id: string }[]) || []).map((v) => v.place_id));
  if (!towns || !towns.length) return bundled();
  const rows = towns as TownRow[];
  const full = rows.filter((t) => t.status === "full");
  const geo: Catalog["geo"] = {}, when: Catalog["when"] = {}, seeDo: Catalog["seeDo"] = {}, rc: Catalog["races"] = {};
  full.forEach((t) => {
    if (t.lat != null && t.lng != null) geo[t.id] = { lat: t.lat, lng: t.lng };
    if (t.when_info) when[t.id] = t.when_info;
    if (t.see_do) seeDo[t.id] = t.see_do;
  });
  ((races as RaceRow[]) || []).forEach((r) => {
    (rc[r.town_id] ||= []).push({ kind: r.kind, badge: r.badge, name: r.name, series: r.series ?? undefined, km: Number(r.km ?? 0), vert: Number(r.vert ?? 0), date: r.race_date ?? undefined, status: r.status ?? undefined, disc: r.discipline ?? undefined, note: r.note ?? undefined });
  });
  const fullTowns = full.map((t) => rowToTown(t, (places as PlaceRow[]) || [], verified));
  return applyEdition({
    towns: fullTowns,
    lite: withoutFull(rows.filter((t) => t.status === "radar").map((t) => ({ slug: t.id, name: t.name, region: t.region, country: t.country, flag: t.flag })), fullTowns),
    geo, when, seeDo, races: rc, source: "db" as const,
  });
}

/**
 * Guide order, used everywhere towns are listed: distinction first (the inspectors' verdict), then
 * alphabetical. Rider reviews never move a town — they are shown beside it as "Riders say".
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const rankTowns = (c: Catalog, _scores?: Record<string, TownScore>) => c.towns.slice().sort(guideOrder);

export const rankIn = (c: Catalog, id: string, scores?: Record<string, TownScore>) =>
  rankTowns(c, scores).findIndex((t) => t.id === id) + 1;

/* ---------- articles ---------- */
const bundledArticles = (): Article[] => ARTICLES;
export function rowToArticle(a: ArticleRow): Article & { id: string; published: boolean; image_url?: string | null } {
  return { id: a.id, title: a.title, dek: a.dek, body: a.body, kind: a.kind ?? undefined, series: a.series ?? undefined, ep: a.episode ?? undefined, town: a.town_id ?? undefined, img: a.image_kind || "road", published: a.published, image_url: a.image_url };
}
export async function loadArticles(): Promise<Article[]> {
  if (!hasSupabase()) return bundledArticles();
  const { data } = await supabasePublic().from("articles").select("*").eq("published", true).order("published_at", { ascending: false });
  if (!data || !data.length) return bundledArticles();
  return (data as ArticleRow[]).map(rowToArticle);
}
export const articleSlugOf = (a: Article) => slugify(a.title);
