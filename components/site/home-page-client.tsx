"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "convex/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Compass,
  MapPin,
  Mountain,
  Route,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { BootstrapData } from "@/components/shared/bootstrap-data";
import { Reveal } from "@/components/site/reveal";
import { DEPARTURE_CITIES, DESTINATIONS } from "@/lib/trip-options";
import { travelImages } from "@/lib/travel-images";

const destinations = [
  {
    name: "Hunza",
    description: "A little closer to the sky.",
    image: travelImages.valley,
    tag: "Valleys & culture",
  },
  {
    name: "Skardu",
    description: "Take the scenic way.",
    image: travelImages.lake,
    tag: "Lakes & landscapes",
  },
  {
    name: "Astore",
    description: "Find your quieter place.",
    image: travelImages.adventure,
    tag: "Trails & mountain air",
  },
];
const promises = [
  { icon: Mountain, text: "Extraordinary places" },
  { icon: SlidersHorizontal, text: "Made around you" },
  { icon: Route, text: "Thoughtfully planned" },
  { icon: Compass, text: "Room for adventure" },
];
const steps = [
  {
    icon: Compass,
    title: "Follow your curiosity",
    text: "Pick your destination, travel dates, and the people coming along.",
  },
  {
    icon: SlidersHorizontal,
    title: "Make it your kind of trip",
    text: "Explore your itinerary. Choose the stays and ride that fit your style.",
  },
  {
    icon: Mountain,
    title: "Look forward to the North",
    text: "Send your booking request and let the next chapter begin.",
  },
];

function plannerLink(pkg: {
  destination: string;
  departureCity: string;
  durationDays: number;
  travelClass: string;
}) {
  return `/design-trip?${new URLSearchParams({ destination: pkg.destination, departureCity: pkg.departureCity, duration: String(pkg.durationDays), travelClass: pkg.travelClass }).toString()}`;
}

export function HomePageClient() {
  const homeData = useQuery(api.site.getHomeData);
  const [activeDestination, setActiveDestination] = useState("All journeys");
  const packages = homeData?.featuredPackages ?? [];
  const filteredPackages =
    activeDestination === "All journeys"
      ? packages
      : packages.filter((pkg) => pkg.destination === activeDestination);

  return (
    <>
      <section className="travel-hero" aria-labelledby="hero-title">
        <Image
          src={travelImages.hero}
          alt="Sunlight falling across a dramatic mountain range"
          fill
          priority
          sizes="100vw"
          className="travel-hero-image"
          quality={90}
        />
        <div className="travel-hero-shade" />
        <div className="travel-container travel-hero-content">
          <div className="travel-eyebrow light hero-enter">
            <span className="travel-live-dot" /> A different kind of getaway
          </div>
          <h1 id="hero-title" className="hero-enter hero-delay-1">
            Less ordinary.
            <br />
            More <em>extraordinary.</em>
          </h1>
          <p className="travel-hero-description hero-enter hero-delay-2">
            Trade the everyday for mountain mornings.
            <br className="hidden sm:block" /> Discover northern Pakistan, your
            way.
          </p>
          <div className="travel-hero-actions hero-enter hero-delay-3">
            <Link className="travel-button orange" href="/design-trip">
              Create my adventure <ArrowUpRight size={18} />
            </Link>
            <a className="travel-text-link light" href="#destinations">
              Find your inspiration <ArrowRight size={17} />
            </a>
          </div>
          <div className="travel-hero-bottom hero-enter hero-delay-3">
            <a href="#destinations" className="travel-scroll-link">
              <span>
                <ArrowDown size={17} />
              </span>{" "}
              A little scroll. A world to discover.
            </a>
            <div className="travel-coordinate">
              <Mountain size={18} />
              <span>
                THE NORTH IS CALLING
                <br />
                <small>Pakistan · Karakoram · Himalayas</small>
              </span>
            </div>
          </div>
        </div>
        <div className="travel-hero-side-label" aria-hidden="true">
          GO FURTHER. FEEL MORE.
        </div>
      </section>

      <div className="travel-container travel-search-wrap">
        <form className="travel-search" action="/design-trip">
          <label>
            <span>
              <MapPin size={15} /> Where to?
            </span>
            <select name="destination" defaultValue="Hunza">
              {DESTINATIONS.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>
              <Route size={15} /> Starting from
            </span>
            <select name="departureCity" defaultValue="Islamabad">
              {DEPARTURE_CITIES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>
              <CalendarDays size={15} /> Your pace
            </span>
            <select name="duration" defaultValue="7">
              <option value="5">A short escape · 5 days</option>
              <option value="7">Time to explore · 7 days</option>
              <option value="10">The long way · 10 days</option>
            </select>
          </label>
          <button className="travel-button" type="submit">
            <Search size={18} /> Let&apos;s explore
          </button>
        </form>
      </div>

      <section id="destinations" className="travel-section travel-container">
        <Reveal className="travel-section-heading">
          <div>
            <p className="travel-eyebrow">Somewhere worth going</p>
            <h2>
              Big landscapes.
              <br />
              <span>Even bigger feelings.</span>
            </h2>
          </div>
          <p>
            Turquoise lakes. Endless valleys. Roads that become stories. Find
            the place that feels like you.
          </p>
        </Reveal>
        <div className="travel-destination-grid">
          {destinations.map((place, index) => (
            <Reveal key={place.name} delay={index * 100}>
              <Link
                href={`/design-trip?destination=${place.name}`}
                className="travel-destination-card"
              >
                <Image
                  src={place.image}
                  alt={`Landscape inspiration for a ${place.name} escape`}
                  fill
                  sizes="(max-width: 700px) 100vw, 33vw"
                />
                <div className="travel-photo-shade" />
                <span className="travel-destination-tag">{place.tag}</span>
                <div className="travel-destination-copy">
                  <div>
                    <h3>
                      {place.name}
                      <span>.</span>
                    </h3>
                    <p>{place.description}</p>
                  </div>
                  <span className="travel-circle-arrow">
                    <ArrowUpRight size={23} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="travel-promise-strip">
        <div className="travel-container">
          {promises.map(({ icon: Icon, text }) => (
            <div key={text}>
              <Icon size={22} strokeWidth={1.5} />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="journeys" className="travel-section travel-container">
        <BootstrapData silent />
        <Reveal className="travel-section-heading">
          <div>
            <p className="travel-eyebrow">Your next great story</p>
            <h2>
              A few of our
              <br />
              <span>favorite escapes.</span>
            </h2>
          </div>
          <Link className="travel-text-link" href="/design-trip">
            Design your own trip <ArrowUpRight size={18} />
          </Link>
        </Reveal>
        <div
          className="travel-filter-row"
          aria-label="Filter featured journeys"
        >
          {[
            "All journeys",
            ...Array.from(new Set(packages.map((pkg) => pkg.destination))),
          ].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={activeDestination === name}
              onClick={() => setActiveDestination(name)}
              className={activeDestination === name ? "active" : ""}
            >
              {name === "All journeys" && <Compass size={15} />}
              {name}
            </button>
          ))}
        </div>
        <div className="travel-package-grid" aria-live="polite">
          {homeData === undefined ? (
            Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="travel-package-skeleton"
                role="status"
              >
                <div />
                <span>Finding your next escape…</span>
              </div>
            ))
          ) : filteredPackages.length ? (
            filteredPackages.map((pkg, index) => (
              <Reveal key={pkg._id} delay={index * 80}>
                <article className="travel-package-card">
                  <Link
                    href={plannerLink(pkg)}
                    className="travel-package-photo"
                  >
                    <Image
                      src={pkg.coverImage || travelImages.lake}
                      alt={pkg.title}
                      fill
                      sizes="(max-width: 700px) 100vw, 33vw"
                      unoptimized
                    />
                    <span className="travel-package-badge">
                      {pkg.travelClass === "business"
                        ? "A little more luxury"
                        : "The scenic escape"}
                    </span>
                    <span className="travel-package-duration">
                      <CalendarDays size={14} />
                      {pkg.durationDays} days
                    </span>
                  </Link>
                  <div className="travel-package-body">
                    <p className="travel-package-location">
                      <MapPin size={13} /> {pkg.departureCity}{" "}
                      <ArrowRight size={12} /> {pkg.destination}
                    </p>
                    <h3>
                      <Link href={plannerLink(pkg)}>{pkg.title}</Link>
                    </h3>
                    <div className="travel-package-meta">
                      <span>
                        <Users size={14} /> Up to {pkg.maxPersons} travelers
                      </span>
                      <span>
                        <Route size={14} /> Customizable
                      </span>
                    </div>
                    <div className="travel-package-price">
                      <div>
                        <span>Starting from</span>
                        <strong>
                          PKR {pkg.basePrice.toLocaleString("en-PK")}
                        </strong>
                      </div>
                      <Link
                        href={plannerLink(pkg)}
                        className="travel-circle-arrow"
                        aria-label={`Explore ${pkg.title}`}
                      >
                        <ArrowUpRight size={21} />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))
          ) : (
            <div className="travel-empty">
              <Compass size={32} />
              <h3>Your adventure starts with an idea.</h3>
              <p>
                Tell us where you&apos;d like to go and explore your trip
                options.
              </p>
              <Link className="travel-button" href="/design-trip">
                Plan a journey <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="travel-story-section">
        <div className="travel-container travel-story-grid">
          <Reveal className="travel-story-photos">
            <div className="travel-story-main">
              <Image
                src={travelImages.adventure}
                alt="A peaceful alpine landscape with room to wander"
                fill
                sizes="(max-width: 800px) 90vw, 40vw"
              />
            </div>
            <div className="travel-story-inset">
              <Image
                src={travelImages.lake}
                alt="Still water reflecting the surrounding mountains"
                fill
                sizes="(max-width: 800px) 45vw, 20vw"
              />
            </div>
            <div className="travel-story-stamp">
              <Compass size={30} strokeWidth={1} />
              <span>
                TAKE THE
                <br />
                SCENIC ROUTE
              </span>
            </div>
          </Reveal>
          <Reveal className="travel-story-copy">
            <p className="travel-eyebrow">A trip that feels like you</p>
            <h2>
              You bring the
              <br />
              wanderlust.
              <br />
              <span>We bring the plan.</span>
            </h2>
            <p>
              More lakeside mornings, fewer open tabs. Build a journey around
              the things you love, with your route, stays, and transport in one
              place.
            </p>
            <ul>
              {[
                "Choose a journey that sparks something",
                "Make the hotels and vehicle your own",
                "See your itinerary before you book",
              ].map((text) => (
                <li key={text}>
                  <span>
                    <Check size={14} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
            <Link className="travel-button" href="/about">
              Get to know PakTrips <ArrowUpRight size={18} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="travel-section travel-container">
        <Reveal className="travel-how-heading">
          <p className="travel-eyebrow">From someday to let&apos;s go</p>
          <h2>
            Great adventures.
            <br />
            <span>Simple beginnings.</span>
          </h2>
        </Reveal>
        <div className="travel-how-grid">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <Reveal key={title} delay={index * 100}>
              <div className="travel-how-card">
                <div>
                  <span>0{index + 1}</span>
                  <Icon size={29} strokeWidth={1.3} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="travel-container travel-cta-wrap">
        <Reveal>
          <div className="travel-cta">
            <Image
              src={travelImages.valley}
              alt="A wide mountain valley beneath an open sky"
              fill
              sizes="100vw"
            />
            <div className="travel-cta-shade" />
            <div className="travel-cta-content">
              <p className="travel-eyebrow light">
                <Sparkles size={15} /> A little adventure looks good on you
              </p>
              <h2>
                Your out-of-office
                <br />
                starts <em>here.</em>
              </h2>
              <p>New places. Fresh perspectives. A story worth telling.</p>
              <Link href="/design-trip" className="travel-button orange">
                Let&apos;s make it happen <ArrowUpRight size={18} />
              </Link>
            </div>
            <span className="travel-cta-note">See you in the mountains.</span>
          </div>
        </Reveal>
      </section>
    </>
  );
}
