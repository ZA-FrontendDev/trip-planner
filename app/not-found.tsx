import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";

export default function NotFound() {
  return (
    <main id="top" className="travel-site">
      <Navbar />
      <div className="travel-not-found travel-container">
        <Compass size={48} strokeWidth={1.2} />
        <p className="travel-eyebrow">A little off the beaten path · 404</p>
        <h1>
          This way to your
          <br />
          <em>next adventure.</em>
        </h1>
        <p>
          We couldn&apos;t find that page. There are still plenty of wonderful
          places to go.
        </p>
        <Link href="/" className="travel-button">
          Back to exploring <ArrowUpRight size={18} />
        </Link>
      </div>
      <Footer />
    </main>
  );
}
