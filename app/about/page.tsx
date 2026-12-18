import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Compass, Heart, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { travelImages } from "@/lib/travel-images";

export const metadata: Metadata = {
  title: "Our story | PakTrips",
  description:
    "Meet a different way to plan northern Pakistan: thoughtful itineraries, personal choices, and a little room for adventure.",
};

const values = [
  {
    icon: Compass,
    title: "The journey matters",
    text: "A good trip is more than a pin on a map. It is the road there, the places you pause, and the time you give yourself to take it all in.",
  },
  {
    icon: SlidersHorizontal,
    title: "Make room for you",
    text: "A family getaway and a friends’ road trip should feel different. Choose your hotels, rooms, and vehicle to make your itinerary your own.",
  },
  {
    icon: Heart,
    title: "Travel with care",
    text: "Go gently. Respect local communities, keep the trails clean, and leave the places you love just as beautiful for the next traveler.",
  },
];

export default function AboutPage() {
  return (
    <main id="top" className="travel-site">
      <Navbar />
      <PageHero
        eyebrow="The spirit of PakTrips"
        title={
          <>
            Some places change
            <br />
            your <em>perspective.</em>
          </>
        }
        description="We believe the best journeys leave you with more than photographs. They leave you feeling a little more alive."
        image={travelImages.valley}
      />
      <section className="travel-section travel-container travel-about-intro">
        <Reveal className="travel-about-image">
          <Image
            src={travelImages.adventure}
            alt="A quiet alpine lake surrounded by mountain peaks"
            fill
            sizes="(max-width: 700px) 100vw, 45vw"
          />
        </Reveal>
        <Reveal className="travel-prose">
          <p className="travel-eyebrow">A little about us</p>
          <h2>
            Less planning.
            <br />
            <span>More being there.</span>
          </h2>
          <p>
            The North has a way of slowing everything down. A winding road. A
            quiet valley. The first glimpse of a lake through the mountains.
            These are the moments we want to help you find.
          </p>
          <p>
            PakTrips brings the pieces of your journey together: where you go,
            where you stay, and how you get there. Start with a curated route,
            explore the day-by-day plan, and shape the details around your
            travel style.
          </p>
          <p>
            Because getting away should feel like something to look forward to,
            from the very first step.
          </p>
          <Link className="travel-text-link" href="/design-trip">
            Find your next chapter <ArrowUpRight size={18} />
          </Link>
        </Reveal>
      </section>
      <section className="travel-values-section">
        <div className="travel-container">
          <Reveal>
            <p className="travel-eyebrow">What guides us</p>
            <h2>
              A thoughtful way
              <br />
              <span>to get a little lost.</span>
            </h2>
          </Reveal>
          <div className="travel-values-grid">
            {values.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={index * 100}>
                <article className="travel-value">
                  <Icon size={32} strokeWidth={1.3} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="travel-section travel-container">
        <Reveal className="travel-section-heading">
          <div>
            <p className="travel-eyebrow">Your journey, your way</p>
            <h2>
              However you wander,
              <br />
              <span>start somewhere wonderful.</span>
            </h2>
          </div>
          <Link className="travel-button" href="/design-trip">
            Design my trip <ArrowUpRight size={18} />
          </Link>
        </Reveal>
        <div className="travel-destination-grid">
          {[
            {
              name: "Hunza",
              image: travelImages.valley,
              text: "For a change of perspective.",
            },
            {
              name: "Skardu",
              image: travelImages.lake,
              text: "For your next deep breath.",
            },
            {
              name: "Astore",
              image: travelImages.adventure,
              text: "For the slower moments.",
            },
          ].map((place, index) => (
            <Reveal key={place.name} delay={index * 100}>
              <Link
                href={`/design-trip?destination=${place.name}`}
                className="travel-destination-card"
              >
                <Image
                  src={place.image}
                  alt={`Scenic inspiration for ${place.name}`}
                  fill
                  sizes="(max-width: 700px) 100vw, 33vw"
                />
                <div className="travel-photo-shade" />
                <div className="travel-destination-copy">
                  <div>
                    <h3>
                      {place.name}
                      <span>.</span>
                    </h3>
                    <p>{place.text}</p>
                  </div>
                  <span className="travel-circle-arrow">
                    <ArrowUpRight size={22} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
