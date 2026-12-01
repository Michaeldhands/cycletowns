import Link from "next/link";
import { Logo } from "./Logo";
import { Subscribe } from "./Subscribe";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <div className="ctfooter">
      <div className="in">
        <div className="ftsub">
          <div>
            <div className="ftsubh">The Cycletowns newsletter</div>
            <div className="ftsubd">New town guides, routes and features. No schedule, no spam, unsubscribe any time.</div>
          </div>
          <Subscribe source="footer" compact />
        </div>
        <div className="ftcols">
          <div className="ftbrand">
            <div className="ftlogo">
              <Logo h={36} />
            </div>
            <p>
              Made by cyclists, for cyclists. The discovery hub for cycle tourism — every town chosen and judged by us, independently.
            </p>
            <div className="ftsoc">
              <a href="https://www.instagram.com/cycletowns" target="_blank" rel="noopener" title="Instagram @cycletowns">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
              </a>
              <a href="https://www.youtube.com/@cycletownshq" target="_blank" rel="noopener" title="YouTube @cycletownshq">
                ▶
              </a>
              <a href="https://www.linkedin.com/company/cycletowns/" target="_blank" rel="noopener" title="LinkedIn">
                in
              </a>
            </div>
          </div>
          <div className="ftcol">
            <h4>Explore</h4>
            <Link href="/towns">Towns</Link>
            <Link href="/rankings">The guide</Link>
            <Link href="/news">News</Link>
            <Link href="/shop">Shop</Link>
            <Link href="/plan">Plan a trip</Link>
            <Link href="/loop">Build a loop</Link>
            <Link href="/events">Events</Link>
          </div>
          <div className="ftcol">
            <h4>Riders</h4>
            <Link href="/membership#subscribe">Subscribe</Link>
            <Link href="/membership#join">Join</Link>
            <Link href="/login">Log in</Link>
          </div>
          <div className="ftcol">
            <h4>For partners</h4>
            <Link href="/for-regions">For regions</Link>
            <Link href="/partners">Become a partner</Link>
            <Link href="/partners#cafe">Cafés &amp; bike shops</Link>
            <Link href="/partners#stay">Stays &amp; hotels</Link>
            <Link href="/partners#brand">Brands &amp; tourism boards</Link>
            <Link href="/partners#enquire">Advertise with us</Link>
          </div>
          <div className="ftcol">
            <h4>Company</h4>
            <Link href="/about">About us</Link>
            <Link href="/how-rankings-work">How the guide works</Link>
            <Link href="/careers">Careers</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of use</Link>
          </div>
        </div>
        <div className="ftbar">
          <div className="ftcopy">© {year} Cycletowns™ · A Sport2040 project · ABN 73 680 648 855</div>
          <div className="ftlegal">
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/image-credits">Image credits</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
