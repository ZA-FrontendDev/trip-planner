import Link from "next/link";
import { ArrowUpRight, Mountain } from "lucide-react";
import { AppLogo } from "@/components/shared/app-logo";

export function Footer() {
  return (
    <footer className="travel-footer">
      <div className="travel-container">
        <div className="travel-footer-top">
          <div>
            <AppLogo
              href="/"
              className="travel-footer-logo"
              imageClassName="h-11 w-auto"
            />
            <p>
              For the roads less rushed.
              <br />
              And the moments that stay with you.
            </p>
            <span className="travel-footer-location">
              <Mountain size={16} /> Made for exploring Pakistan.
            </span>
          </div>
          <div>
            <h3>Find your escape</h3>
            {["Hunza", "Skardu", "Naran", "Astore", "Deosai"].map((place) => (
              <Link key={place} href={`/design-trip?destination=${place}`}>
                {place}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
          <div>
            <h3>Around here</h3>
            <Link href="/about">Our story</Link>
            <Link href="/#journeys">Our journeys</Link>
            <Link href="/design-trip">Design your trip</Link>
            <Link href="/contact">Get in touch</Link>
          </div>
          <div className="travel-footer-invite">
            <span>Have a place in mind?</span>
            <Link href="/contact">
              Let&apos;s talk
              <br />
              adventure. <ArrowUpRight size={28} />
            </Link>
            <p>Big plans start with a little hello.</p>
          </div>
        </div>
        <div className="travel-footer-bottom">
          <p>© {new Date().getFullYear()} PakTrips. All rights reserved.</p>
          <span>Go somewhere that stays with you.</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
