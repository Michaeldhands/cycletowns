import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/Prose";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <ProsePage
      kick="About"
      title="A guide, not a directory."
      lead="Cycletowns is an independent guide to the world’s best cycling towns — judged by inspectors who ride unannounced and pay their own way."
    >
      <div className="wprose">
        <p>
          Everyone who rides knows a town that gets it right: climbs from the door, roads that feel safe, a café that opens
          early and doesn’t blink at cleats, somewhere to lock the bike that isn’t the car park. And everyone has followed a
          glossy “cycling destination” page to a town that didn’t. The information riders need is scattered, out of date, or
          paid for by the place being described.
        </p>
        <p>
          The Michelin Guide solved the same problem for food more than a century ago: anonymous inspectors, the same
          standard everywhere, a few distinctions that mean something, and a rule that no one can buy one. Cycletowns brings
          that model to riding.
        </p>
        <h3>How it works</h3>
        <p>
          Every town is judged on the same five things — the riding, the climbing, the roads, the stops and the welcome. The
          best carry one, two or three wheels. Inspectors ride unannounced; until they have, a distinction is marked
          provisional. What riders think sits beside each entry, never inside it. <Link href="/how-rankings-work">How the guide works ›</Link>
        </p>
        <h3>One edition at a time</h3>
        <p>
          Like a Michelin city guide, we publish a region in full before moving on. The first edition is Victoria, then the
          rest of Australia, then the towns the world rides to.
        </p>
        <h3>Who we are</h3>
        <p>
          Cycletowns is published by Sport2040, an Australian company, and led by founder <b>Michael Hands</b>. Our inspectors
          are anonymous by design: they are experienced riders and writers who are paid by us and by no one else, and who never
          tell a town they are coming.
        </p>
        <h3>How it is paid for</h3>
        <p>
          By readers who choose to become members, by regions that fund an edition so inspectors can get there sooner, and by
          partners who reach riders through clearly labelled advertising. None of them can buy a place or a distinction.{" "}
          <Link href="/for-regions">For regions ›</Link> · <Link href="/membership">Subscribe or join ›</Link>
        </p>
      </div>
      <div className="row btnpair" style={{ gap: 10, marginTop: 20, flexWrap: "wrap" }}>
        <Link href="/rankings" className="lk-coral big">Read the guide</Link>
        <Link href="/how-rankings-work" className="lk-ghost big">How the guide works</Link>
      </div>
    </ProsePage>
  );
}
