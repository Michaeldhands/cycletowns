import type { Metadata } from "next";
import { alternatesFor } from "@/lib/i18n";
import { Suspense } from "react";
import Link from "next/link";
import { AskButton } from "@/components/AskButton";
import { notFound } from "next/navigation";
import { TopBar } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { Photo } from "@/components/Photo";
import { SectionCarousel } from "@/components/Carousel";
import { CafeCard, RideCard, ShopCard, ThingCard, TownCard } from "@/components/Cards";
import { TownMap } from "@/components/TownMap";
import { SaveButton } from "@/components/SaveButton";
import { ReviewForm } from "@/components/ReviewForm";
import { VerifyRide } from "@/components/VerifyRide";
import { StravaNotice } from "@/components/StravaNotice";
import { Avatar } from "@/components/Avatar";
import { currentUser } from "@/lib/supabase/server";
import { eventsForTown } from "@/lib/events";
import { loadEvents } from "@/lib/events-data";
import { EventCard } from "@/components/EventCards";
import { fetchTownReviews } from "@/lib/reviews";
import { CRITERIA, DISTINCTIONS, distinctionOf, homeOrder } from "@/lib/distinctions";
import { Distinction } from "@/components/Distinction";
import { Inspection } from "@/components/Inspection";
import { inEdition, inspectionFor, staysFor, EDITION } from "@/lib/edition";
import { fetchFeed, fetchTownGroups } from "@/lib/community";
import { isConnected } from "@/lib/strava-server";
import { hasStrava, km } from "@/lib/strava";
import { loadCatalog, rankTowns, type Catalog } from "@/lib/content";
import { PostCard, PostComposer } from "@/components/Community";
import { photoURL, ridePic, townHero, townImages } from "@/lib/images";
import {
  DIM_LABELS,
  LITE_TOWNS,
  TOWNS,
  catScore,
  plural,
  regionOf,
  rideDiscipline,
  type ScoreDims,
  type Town,
  type WhenInfo,
  placeLine,
} from "@/lib/towns";

export const dynamicParams = true;
export const dynamic = "force-dynamic";
export function generateStaticParams() {
  return [...TOWNS.map((t) => ({ slug: t.id })), ...LITE_TOWNS.map((t) => ({ slug: t.slug }))];
}

export async function generateMetadata({ params }: PageProps<"/towns/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await loadCatalog();
  const t = c.towns.find((x) => x.id === slug);
  if (t) {
    return {
      title: `${t.name} cycling guide — routes, cafés, bike shops`,
      description: t.blurb,
      alternates: alternatesFor(`/towns/${t.id}`),
      openGraph: { images: [townHero(t, 1200)] },
    };
  }
  const l = c.lite.find((x) => x.slug === slug);
  // Preview pages carry a name and a stock photo, nothing more. Google treats large numbers of
  // near-identical template pages as low quality, and that judgement lands on the whole domain —
  // so they stay out of the index until each has a real guide.
  return l
    ? { title: `${l.name} — Cycletown`, alternates: alternatesFor(`/towns/${l.slug}`), robots: { index: false, follow: true } }
    : {};
}

/* ---------- helpers ---------- */
const MON = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

function whenFor(c: Catalog, t: Town): WhenInfo & { getting?: string; terrain?: string; tip?: string; currency?: string } {
  const w = c.when[t.id] as WhenInfo & { getting?: string; terrain?: string; tip?: string; currency?: string };
  if (w) return w;
  const geo = c.geo[t.id];
  const south = (geo && geo.lat < 0) || regionOf(t.country) === "oceania" || t.country === "South Africa";
  return {
    ride: south ? [2, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 2] : [0, 0, 1, 1, 2, 2, 2, 2, 2, 1, 0, 0],
    crowd: south ? [2, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 2] : [0, 0, 1, 1, 1, 2, 2, 2, 1, 1, 0, 0],
    best: south ? "Oct–Apr — the warmer, drier half of the year." : "May–Sep — long days and settled weather.",
    peak: south ? "Summer school holidays (Dec–Jan)." : "Peak summer (Jul–Aug).",
    quiet: "The shoulder weeks either side of peak — milder roads and better value.",
    climate: "Best riding comes in the warmer, drier months; check local conditions before you go.",
    terrain: "A mix of road, gravel and trail riding — see Top rides above.",
    tip: "Ride early to beat heat and traffic in the busy season.",
  };
}


function DimBar({ label, v }: { label: string; v: number }) {
  return (
    <div className="dimrow">
      <span className="dl">{label}</span>
      <span className="dt">
        <i style={{ width: `${(v / 5) * 100}%` }} />
      </span>
    </div>
  );
}

/* ---------- page ---------- */
export default async function TownPage({ params }: PageProps<"/towns/[slug]">) {
  const { slug } = await params;
  const [c, me] = await Promise.all([loadCatalog(), currentUser()]);
  const t = c.towns.find((x) => x.id === slug);
  if (!t) return <LiteTownPage c={c} slug={slug} userId={me?.id ?? null} />;

  const [{ reviews, score }, groups, posts] = await Promise.all([fetchTownReviews(t.id), fetchTownGroups(t.id), fetchFeed({ townId: t.id, limit: 6 })]);
  const dist = distinctionOf(t);
  const judged = inEdition(t);            // outside the edition a town is researched, not yet judged
  const insp = inspectionFor(t.id);
  const stays = staysFor(t.id);
  const riders = score && score.review_count > 0 ? score : null;
  const mine = me ? reviews.find((r) => r.user_id === me.id) : undefined;
  const stravaOn = hasStrava() && Boolean(me) && Boolean(mine);
  const stravaConnected = stravaOn && me ? await isConnected(me.id) : false;
  const imgs = townImages(t);
  const geo = c.geo[t.id];
  const w = whenFor(c, t);
  const events = eventsForTown(await loadEvents(), t.id);
  const seedo = c.seeDo[t.id] || [];
  // Nearby means nearby: the closest guides within a long weekend's drive, not "same continent".
  const here = c.geo[t.id];
  const related = here
    ? c.towns
        .filter((x) => x.id !== t.id && c.geo[x.id])
        .map((x) => ({ x, d: km(here, c.geo[x.id]) }))
        .filter((o) => o.d <= 300) // a drive, not a ferry
        .sort((a, b) => a.d - b.d)
        .slice(0, 4)
        .map((o) => o.x)
    : [];
  const cat = t.tags[0]?.toLowerCase() || "road";
  const more = related.length >= 2 ? related : [...related, ...c.towns.slice().sort(homeOrder).filter((x) => x.id !== t.id && !related.includes(x))].slice(0, 4);

  return (
    <>
      <TopBar back={{ href: "/rankings", label: "The guide" }} />

      <div className="whero">
        <Photo src={imgs.length ? photoURL(imgs[0], 1400) : townHero(t, 1400)} alt={t.name} />
        <div className="wov">
          <div className="winner">
            <div className="bc">
              <Link href="/rankings">The guide</Link> › {t.region} › <b>{t.name}</b>
            </div>
            <h1>{t.name}</h1>
            <div className="meta">
              {judged ? <Distinction level={dist.level} status={dist.status} variant="onphoto" /> : <span className="sc">Not yet in the guide</span>}
              {riders && (
                <span className="sc" title="Riders say — kept separate from the guide's distinction">
                  Riders say ★ {riders.score.toFixed(1)} · {plural(riders.review_count, "review")}
                </span>
              )}
              <span className="sc">
                {t.flag} {placeLine(t.region, t.country)}
              </span>
            </div>
            <div className="wbar">
              <Link href={`/plan?town=${t.id}`} className="lk-coral big">
                Plan a trip here
              </Link>
              <SaveButton id={t.id} light userId={me?.id ?? null} />
            </div>
          </div>
        </div>
      </div>

      {!judged && (
        <div className="wsec" style={{ paddingBottom: 0 }}>
          <div className="outside">
            <b>Outside {EDITION.title.toLowerCase()}.</b> {t.name} is on the roadmap: researched, not yet judged. It joins the
            guide, with a distinction, when its edition is published. <Link href="/rankings">See the guide ›</Link>
          </div>
        </div>
      )}

      {insp ? (
        <Inspection town={t.name} level={dist.level} insp={insp} stays={stays} />
      ) : (
      <div className="wsec">
        <p style={{ fontSize: 16, color: "var(--grey-d)", maxWidth: 800, lineHeight: 1.55 }}>{t.blurb}</p>
        {imgs.length > 1 && (
          <div className="gallery" style={{ marginTop: 14 }}>
            {imgs.map((f) => (
              <div className="gth" key={f}>
                <Photo src={photoURL(f, 360)} alt={t.name} />
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      <div className="wsec">
        <div className="twocol">
          <div>
            {geo && <TownMap name={t.name} geo={geo} />}
            <div className="maplegend">
              <span>
                <i style={{ background: "#FD3D35" }} /> Ride start
              </span>
            </div>
          </div>
          <div className="wscorebox" style={{ maxWidth: "none" }}>
            <h3 style={{ fontSize: 14, fontWeight: 800 }}>
              {judged ? `${DISTINCTIONS[dist.level].name} — ${DISTINCTIONS[dist.level].short.toLowerCase()}` : "Not yet judged"}
            </h3>
            <div className="csub" style={{ color: "var(--grey-m)", fontSize: 12.5, margin: "2px 0 10px", lineHeight: 1.5 }}>
              {judged ? DISTINCTIONS[dist.level].line : "Researched for a future edition."}{" "}
              {!judged ? "" : dist.status === "inspected"
                ? `Confirmed by an anonymous inspection${t.inspectedAt ? ` (${new Date(t.inspectedAt).toLocaleDateString("en-AU", { month: "long", year: "numeric" })})` : ""}.`
                : "Provisional — set from desk research until one of our inspectors rides here, unannounced and at our expense."}{" "}
              <Link href="/how-rankings-work">How the guide works ›</Link>
            </div>
            {CRITERIA.map((k) => (
              <DimBar key={k.dim} label={k.name} v={t.scoreDims[k.dim]} />
            ))}
            <div style={{ marginTop: 12 }}>
              <a href="#review" className="lk-coral" style={{ fontSize: 13 }}>
                {mine ? "Update your review" : `Review ${t.name}`}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* PLAN YOUR VISIT */}
      <div className="wsec">
        <div className="wh">
          <div>
            <h2>Plan your visit</h2>
            <span className="wsub">when to ride, when it’s busy, and what to know</span>
          </div>
        </div>
        <div className="whenwrap">
          <div className="whenbox">
            <h3>When to go</h3>
            <div className="monrow">
              {w.ride.map((rq, i) => (
                <div className={"moncell" + (w.crowd[i] >= 2 ? " peak" : "")} key={i}>
                  <div className="dot" />
                  <div className="bar" style={{ background: rq >= 2 ? "#01536C" : rq === 1 ? "#86b6c6" : "#e1e6e8" }} />
                  <div className="m">{MON[i]}</div>
                </div>
              ))}
            </div>
            <div className="monleg">
              <span>
                <i style={{ background: "#01536C" }} /> Prime riding
              </span>
              <span>
                <i style={{ background: "#86b6c6" }} /> Still good
              </span>
              <span>
                <i style={{ background: "#e1e6e8" }} /> Off-season
              </span>
              <span>
                <i style={{ background: "#FD3D35", borderRadius: "50%" }} /> Peak crowds
              </span>
            </div>
            <div className="whenlines">
              <div className="wl">
                🚴
                <div>
                  <b>Best riding:</b> {w.best}
                </div>
              </div>
              <div className="wl">
                👥
                <div>
                  <b>Peak crowds:</b> {w.peak}
                </div>
              </div>
              <div className="wl">
                💸
                <div>
                  <b>Best value:</b> {w.quiet}
                </div>
              </div>
            </div>
          </div>
          <div className="gtkbox">
            <h3>Good to know</h3>
            <div className="gtkgrid">
              {w.getting && (
                <div className="f">
                  <span className="fi">📍</span>
                  <div>
                    <b>Getting there.</b> {w.getting}
                  </div>
                </div>
              )}
              {w.terrain && (
                <div className="f">
                  <span className="fi">⛰️</span>
                  <div>
                    <b>Terrain.</b> {w.terrain}
                  </div>
                </div>
              )}
              {w.climate && (
                <div className="f">
                  <span className="fi">🌤️</span>
                  <div>
                    <b>Climate.</b> {w.climate}
                  </div>
                </div>
              )}
              {w.currency && (
                <div className="f">
                  <span className="fi">💶</span>
                  <div>
                    <b>Currency &amp; language.</b> {w.currency}
                  </div>
                </div>
              )}
              {w.tip && (
                <div className="f">
                  <span className="fi">💡</span>
                  <div>
                    <b>Local tip.</b> {w.tip}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RIDES */}
      <SectionCarousel
        title={`Top rides in ${t.name}`}
        sub={`${plural(t.routes.length, "route")} & climbs`}
        filters={[
          { id: "road", label: "Road" },
          { id: "gravel", label: "Gravel" },
          { id: "mtb", label: "MTB" },
          { id: "climbs", label: "Climbs" },
        ]}
        items={t.routes.map((p) => ({ key: p.n, filter: rideDiscipline(p), node: <RideCard t={t} p={p} /> }))}
      />

      {/* EVENTS — the real, verified ones, with a link to the organiser */}
      {events.length > 0 && (
        <div className="wsec">
          <div className="wh">
            <div>
              <h2>Events here</h2>
              <span className="wsub">Mass-participation rides you can actually enter — checked against the organiser&rsquo;s own site</span>
            </div>
            <Link href="/events" className="lk-ghost" style={{ textDecoration: "none", padding: "7px 13px", fontSize: 12.5 }}>
              All events ›
            </Link>
          </div>
          <div className="evgrid">
            {events.map((e) => <EventCard key={e.slug} e={e} />)}
          </div>
        </div>
      )}


      {/* GROUPS — only once there are some; an empty room helps nobody */}
      {groups.length > 0 && (
      <div className="wsec">
        <div className="wh">
          <div>
            <h2>Groups in {t.name}</h2>
            <span className="wsub">{groups.length ? groups.length === 1 ? "1 club to join" : `${groups.length} clubs & crews to join` : "clubs & crews to join"}</span>
          </div>
          <Link href={`/groups/new?town=${t.id}`} className="lk-ghost" style={{ padding: "7px 13px", fontSize: 12.5 }}>+ Start a group</Link>
        </div>
        {groups.length === 0 ? (
          <div className="unlocknote" style={{ fontSize: 14, padding: 14 }}>
            No groups here yet. Ride here regularly? <Link href={`/groups/new?town=${t.id}`}>Start the first one</Link> and riders visiting {t.name} will find you.
          </div>
        ) : (
          <div className="wgrid">
            {groups.slice(0, 8).map((g) => (
              <Link href={`/groups/${g.id}`} className="wcard" key={g.id} style={{ textDecoration: "none" }}>
                <div className="wph" style={{ height: 110 }}>
                  <Photo src={ridePic("group", "grp-" + g.id, 520)} />
                  <span className="wpill">{g.privacy === "public" ? "Public" : "🔒 Private"}</span>
                </div>
                <div className="wcb">
                  <div className="wcn">{g.name}</div>
                  <div className="wcd">{g.description || [g.discipline, g.ride_day, g.ride_time].filter(Boolean).join(" · ")}</div>
                  <span className="wlink">{g.member_count} member{g.member_count === 1 ? "" : "s"} · View ›</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      )}

      {/* TOWN FEED — likewise hidden until riders have posted */}
      {posts.length > 0 && (
      <div className="wsec">
        <div className="wh">
          <div>
            <h2>From the saddle in {t.name}</h2>
            <span className="wsub">ride reports & intel from riders here</span>
          </div>
          <Link href="/feed" className="lk-ghost" style={{ padding: "7px 13px", fontSize: 12.5 }}>Whole feed ›</Link>
        </div>
        <div className="twocol">
          <div>
            {posts.length === 0 && <p className="wsub" style={{ display: "block", marginBottom: 10 }}>Nothing posted yet — be the first to report a ride in {t.name}.</p>}
            {posts.map((p) => <PostCard key={p.id} p={p} />)}
          </div>
          <PostComposer userId={me?.id ?? null} townId={t.id} />
        </div>
      </div>
      )}

      {/* CAFÉS / SHOPS / THINGS */}
      <SectionCarousel
        title="Best café stops"
        sub={`${plural(t.cafes.length, "café")}, researched by us`}
        items={t.cafes.map((p) => ({ key: p.n, node: <CafeCard t={t} p={p} /> }))}
      />
      <SectionCarousel
        title="Bike shops & hire"
        sub={`${plural(t.shops.length, "shop")} & hire`}
        items={t.shops.map((p) => ({ key: p.n, node: <ShopCard t={t} p={p} /> }))}
      />
      {seedo.length > 0 && (
        <SectionCarousel
          title={`Things to do in ${t.name}`}
          sub="beyond the bike"
          items={seedo.map((s) => ({ key: s[1], node: <ThingCard t={t} s={s} /> }))}
        />
      )}

      {/* REVIEWS */}
      <div className="wsec" id="review">
        <div className="wh">
          <div>
            <h2>Riders say</h2>
            <span className="wsub">{riders ? `★ ${riders.score.toFixed(1)} from ${plural(riders.review_count, "rider")}. Riders have their say here — they never change the guide’s distinction.` : "From riders who’ve ridden here. Riders have their say — they never change the guide’s distinction."}</span>
          </div>
        </div>
        <div className="twocol">
          <div>
            {reviews.length === 0 && (
              <div className="unlocknote" style={{ fontSize: 14, padding: 16, marginBottom: 14 }}>
                No rider reviews yet — be the first to say how {t.name} rides.
              </div>
            )}
            <div className="wgrid g2">
              {reviews.map((r) => {
                const avg = (r.cafes + r.routes + r.safety + r.climbs + r.storage) / 5;
                return (
                  <div className="rvcard" key={r.id}>
                    <div className="rvtop">
                      <Avatar name={r.profiles?.display_name || "Rider"} url={r.profiles?.avatar_url} size={38} />
                      <div>
                        <div className="rvname">{r.profiles?.display_name || "Rider"}</div>
                        <div className="rvmeta">{[r.ride_type, r.profiles?.home_town].filter(Boolean).join(" · ")} · {new Date(r.created_at).toLocaleDateString("en-AU", { month: "short", year: "numeric" })}</div>
                      </div>
                      <span className="rvsc">
                        {r.verified_at && <span className="rvver" title="We matched a ride of theirs starting near here">✓ Ride verified</span>}
                        ★ {avg.toFixed(1)}
                      </span>
                    </div>
                    {r.body && <p className="rvbody">{r.body}</p>}
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <ReviewForm townId={t.id} townName={t.name} userId={me?.id ?? null} existing={mine} />
            {stravaOn && (
              <Suspense fallback={null}>
                <StravaNotice />
              </Suspense>
            )}
            {stravaOn && <VerifyRide townId={t.id} townName={t.name} verified={Boolean(mine?.verified_at)} connected={stravaConnected} />}
          </div>
        </div>
      </div>

      {/* MORE TOWNS */}
      {more.length > 0 && (
        <div className="wsec" style={{ paddingBottom: 40 }}>
          <div className="wh">
            <div>
              <h2>{related.length >= 2 ? "More Cycletowns nearby" : "Where to ride next"}</h2>
              <span className="wsub">keep exploring</span>
            </div>
          </div>
          <div className="wgrid">
            {more.map((x) => (
              <TownCard key={x.id} t={x} />
            ))}
          </div>
          <div className="photocredit" style={{ margin: "26px 0 0" }}>
            {t.photo ? "Town photos via Wikimedia Commons (CC). " : ""}Rider and venue imagery is licensed stock; venue cards link to Google Maps.
          </div>
          <div className="photocredit" style={{ margin: "8px 0 0" }}>
            Know {t.name}? <Link href={`/contact?about=${encodeURIComponent(t.name)}`}>Correct this page, or add a business we’ve missed ›</Link>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

/* ---------- towns without a full guide yet ---------- */
async function LiteTownPage({ c, slug, userId }: { c: Catalog; slug: string; userId: string | null }) {
  const l = c.lite.find((x) => x.slug === slug);
  if (!l) notFound();
  const nearby = rankTowns(c).filter((x) => regionOf(x.country) === regionOf(l.country)).slice(0, 4);
  return (
    <>
      <TopBar back={{ href: "/rankings", label: "The guide" }} />
      <div className="whero" style={{ height: 320 }}>
        <Photo src={ridePic(null, "lite-" + slug, 1400)} alt="Riding, not this town" />
        <div className="evheronote">Stock riding photo — not {l.name}. A real one comes with the guide.</div>
        <div className="wov">
          <div className="winner">
            <div className="bc">
              <Link href="/">Cycletowns</Link> › {l.region} › <b>{l.name}</b>
            </div>
            <h1>{l.name}</h1>
            <div className="meta">
              <span className="sc">
                {l.flag} {placeLine(l.region, l.country)}
              </span>
              <span className="sc">Guide in progress</span>
            </div>
          </div>
        </div>
      </div>
      <div className="wsec">
        <div className="concierge">
          <div className="cgl">
            <div className="cgtag">On our radar</div>
            <h2>{l.name} is on the Cycletowns list — the full guide is coming.</h2>
            <p>
              We’re researching routes, café stops and bike shops for {l.name}. Save it and it’ll be in your list when the guide
              lands. Know it well? Tell us what belongs in it.
            </p>
            <div className="wbar">
              <Link href="/contact" className="lk-coral big">
                Suggest what to include
              </Link>
              <SaveButton id={slug} light userId={userId} />
            </div>
          </div>
          <div className="cgr">
            <Photo src={ridePic("group", "lite2-" + slug, 900)} />
          </div>
        </div>
      </div>
      {nearby.length > 0 && (
        <div className="wsec" style={{ paddingBottom: 40 }}>
          <div className="wh">
            <div>
              <h2>Full guides in the region</h2>
            </div>
          </div>
          <div className="wgrid">
            {nearby.map((x) => (
              <TownCard key={x.id} t={x} />
            ))}
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}
