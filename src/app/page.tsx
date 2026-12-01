import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { bannerAlt, bannerSrc } from "@/lib/banners";
import { loadBanners } from "@/lib/banners-data";
import { LpCarousel } from "@/components/Carousel";
import { TownCard } from "@/components/Cards";
import { Photo } from "@/components/Photo";
import { HeroAsk } from "@/components/HeroAsk";
import { starters } from "@/lib/ask/starters";
import { loadArticles, loadCatalog } from "@/lib/content";
import { OriginalCard } from "@/components/NewsCards";
import { DISTINCTIONS, distinctionOf, guideOrder } from "@/lib/distinctions";
import { EDITION, inEdition, inspectionFor } from "@/lib/edition";
import { Wheels } from "@/components/Distinction";

export const revalidate = 300;

/* The home page shows the product rather than describing it: what the guide is → the edition,
   by distinction → one written verdict → ask the guide → the writing → why it can be trusted →
   one invitation. Tools (planner, loop builder, events) live in the menu, not on the cover.

   Deliberately absent: an empty "your brand here" slot, a second newsletter form (the footer has
   one on every page), and three separate sign-up pitches saying the same thing. */

export default async function Home() {
  const [c, articles, banners] = await Promise.all([loadCatalog(), loadArticles(), loadBanners()]);
  const feat = c.towns.filter(inEdition).sort(guideOrder);
  const feature = c.towns.find((t) => t.id === "bright") || feat[0];
  const featureEntry = feature ? inspectionFor(feature.id) : undefined;

  return (
    <>
      <SiteNav />

      {/* HERO — what this is, in one line */}
      <div className="hero">
        <Photo src={bannerSrc(banners, "home-hero", 1600)} alt={bannerAlt(banners, "home-hero")} className="heroimg" />
        <div className="in" style={{ position: "relative", zIndex: 1 }}>
          <div className="hero-l">
            <div className="herok">The Cycletowns guide · {EDITION.title}</div>
            <h1>
              The best places
              <br />
              to ride, judged.
            </h1>
            <div className="lede">
              Our inspectors ride every town unannounced and pay their own way. No town, business or brand can buy a
              place in the guide.
            </div>
            <div className="btns">
              <Link href="/rankings" className="lk-coral big">
                Read the guide
              </Link>
              {feature && (
                <Link href={`/towns/${feature.id}`} className="lk-ghost big onphoto">
                  A sample entry: {feature.name}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* THE GUIDE — the edition, by distinction */}
      <div className="sec2 alt" id="towns">
        <div className="in">
          <div className="kick">{EDITION.title}</div>
          <div className="h2">{feat.length} towns, judged</div>
          <div className="distkey">
            {([1, 2, 3] as const).map((l) => (
              <div key={l}>
                <Wheels level={l} size={18} />
                <b>{DISTINCTIONS[l].short}</b>
                <span>{DISTINCTIONS[l].line.split(". ")[0]}.</span>
              </div>
            ))}
          </div>
          <div className="lead">
            Every town in the guide is a good place to ride. The best carry one, two or three wheels. Distinctions stay
            provisional until our inspectors have ridden there.
          </div>
          <LpCarousel>
            {feat.map((t) => (
              <TownCard key={t.id} t={t} />
            ))}
          </LpCarousel>
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <Link href="/rankings" className="lk-coral big">
              The whole guide ›
            </Link>
          </div>
        </div>
      </div>

      {/* FROM THE GUIDE — show the product: a written verdict */}
      {feature && featureEntry && (
        <div className="sec2" id="entry">
          <div className="in">
            <div className="homeentry">
              <div className="entryk">
                <Wheels level={distinctionOf(feature).level} size={15} />
                <span>From the guide · {feature.name} · sample entry</span>
              </div>
              <blockquote>{featureEntry.verdict}</blockquote>
              <p>{featureEntry.body[0]}</p>
              <Link href={`/towns/${feature.id}`} className="lk-ghost big">
                Read the {feature.name} entry ›
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ASK THE GUIDE */}
      <div className="sec2 askband" id="ask">
        <div className="in" style={{ maxWidth: 760 }}>
          <div className="kick">Ask the guide</div>
          <div className="h2">Where should I ride this weekend?</div>
          <div className="lead">Ask in plain words. Answers come from the guide’s own entries, routes and events — and it says so when it doesn’t know.</div>
          <HeroAsk chips={starters().slice(0, 3)} />
        </div>
      </div>

      {/* WRITING */}
      <div className="sec2" id="news">
        <div className="in">
          <div className="kick">Written by the Cycletowns team</div>
          <div className="h2">Stories from the road</div>
          <LpCarousel>
            {articles.slice(0, 8).map((a, i) => (
              <OriginalCard key={i} a={a} idx={i} />
            ))}
          </LpCarousel>
          <div style={{ textAlign: "center", marginTop: 18 }}>
            <Link href="/news" className="lk-ghost big">
              All stories ›
            </Link>
          </div>
        </div>
      </div>

      {/* WHY TRUST IT */}
      <div className="sec2 alt" id="trust">
        <div className="in">
          <div className="kick">Why trust it</div>
          <div className="h2">Nothing here is for sale.</div>
          <div className="trustgrid">
            <div>
              <b>No one pays for a distinction.</b>
              <p>Not towns, not regions, not brands. Partners can’t buy a wheel, a place in the guide or a word of a review.</p>
            </div>
            <div>
              <b>Inspected anonymously.</b>
              <p>
                Inspectors ride each town unannounced and pay their own way. Until they have, a distinction is marked
                provisional — and the third wheel is only ever awarded in person.
              </p>
            </div>
            <div>
              <b>Riders say, separately.</b>
              <p>Rider reviews sit beside the guide, never inside it — so a town can’t be talked up into a distinction.</p>
            </div>
            <div>
              <b>Checked, not scraped.</b>
              <p>Events are checked against the organiser’s own site. Photos are what they say they are, and credited.</p>
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: 18 }}>
            <Link href="/how-rankings-work" className="lk-ghost big">
              How the guide works
            </Link>
          </div>
        </div>
      </div>

      {/* ONE INVITATION */}
      <div className="sec2 alt" style={{ paddingTop: 0 }}>
        <div className="in">
          <div className="finalcta">
            <h2>Ride with us.</h2>
            <p>
              Subscribe free for new towns, routes and what our inspectors find. Or join as a member and help pay for an
              independent guide — and a stronger voice for riders.
            </p>
            <div className="fcbtns">
              <Link href="/membership#subscribe" className="lk-coral big">
                Subscribe free
              </Link>
              <Link href="/membership#join" className="lk-ghost big fcghost">
                Join
              </Link>
            </div>
            <p className="finalsub">
              Run a café, shop, stay or tour riders visit? <Link href="/partners">Partner with us ›</Link>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
