"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Mountain,
  Pause,
  Play,
} from "lucide-react";
import { travelImages } from "@/lib/travel-images";
import "./tour-hero.css";

const photoColumns = [
  [
    {
      src: travelImages.valley,
      position: "25% center",
      alt: "Sunlit mountain valley",
    },
    {
      src: travelImages.lake,
      position: "center",
      alt: "Mountains reflected in a peaceful lake",
    },
    {
      src: travelImages.hero,
      position: "30% center",
      alt: "Dramatic alpine peaks",
    },
    {
      src: travelImages.adventure,
      position: "left center",
      alt: "A lakeside mountain escape",
    },
  ],
  [
    {
      src: travelImages.adventure,
      position: "center",
      alt: "An open lake beneath the mountains",
    },
    {
      src: travelImages.hero,
      position: "70% center",
      alt: "Rugged peaks reaching into the sky",
    },
    {
      src: travelImages.valley,
      position: "75% center",
      alt: "A quiet valley in the wilderness",
    },
    {
      src: travelImages.lake,
      position: "25% center",
      alt: "Still water and mountain air",
    },
  ],
  [
    {
      src: travelImages.lake,
      position: "75% center",
      alt: "A scenic waterside retreat",
    },
    {
      src: travelImages.valley,
      position: "center",
      alt: "Rolling landscapes on the scenic route",
    },
    {
      src: travelImages.adventure,
      position: "right center",
      alt: "A fresh perspective on the mountains",
    },
    {
      src: travelImages.hero,
      position: "center",
      alt: "A spectacular mountain horizon",
    },
  ],
];

export function TourHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 901px)");
    const visibility = new IntersectionObserver(([entry]) => {
      section.dataset.visible = String(entry.isIntersecting);
    });
    visibility.observe(section);

    let frame = 0;
    const update = () => {
      frame = 0;
      const headerHeight = desktop.matches ? 84 : 72;
      const distance =
        section.offsetHeight - (window.innerHeight - headerHeight);
      const progress =
        motion.matches || !desktop.matches
          ? 0
          : Math.min(
              1,
              Math.max(
                0,
                (headerHeight - section.getBoundingClientRect().top) /
                  Math.max(distance, 1),
              ),
            );
      const expansion = Math.min(progress / 0.6, 1);
      section.style.setProperty("--tour-expansion", String(expansion));
      section.style.setProperty(
        "--tour-copy-opacity",
        String(Math.max(0, 1 - expansion * 2.2)),
      );
      // Prevent invisible calls to action from retaining keyboard focus.
      const copyHidden =
        expansion >= 0.46 && !copyRef.current?.contains(document.activeElement);
      if (copyRef.current) copyRef.current.inert = copyHidden;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    desktop.addEventListener("change", schedule);
    return () => {
      visibility.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      desktop.removeEventListener("change", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="tour-hero"
      aria-labelledby="tour-hero-title"
      data-paused={paused}
    >
      <div className="tour-hero-stage">
        <div ref={copyRef} className="tour-hero-copy">
          <p className="tour-hero-eyebrow">
            <Mountain size={17} strokeWidth={1.6} /> Northern Pakistan. Endless
            possibilities.
          </p>
          <h1 id="tour-hero-title">
            Choose your
            <br /> next great escape.
            <span>
              Make it
              <br /> extraordinary.
            </span>
          </h1>
          <p className="tour-hero-description">
            Discover breathtaking places with a journey designed around you.
          </p>
          <div className="tour-hero-actions">
            <Link className="tour-hero-button primary" href="/design-trip">
              Design my trip <ArrowUpRight size={18} />
            </Link>
            <Link className="tour-hero-button secondary" href="/contact">
              Plan with us <CalendarDays size={18} />
            </Link>
          </div>
          <a className="tour-hero-scroll" href="#destinations">
            Scroll into your next adventure <ArrowDown size={14} />
          </a>
        </div>

        <div
          className="tour-hero-board"
          aria-label="Mountain and lake travel inspiration"
        >
          <div className="tour-hero-gallery" aria-hidden="true">
            {photoColumns.map((photos, column) => (
              <div
                className="tour-hero-column"
                key={column}
                style={
                  {
                    "--column-offset": `${25 + column * 10}%`,
                    "--column-duration": `${28 + column * 7}s`,
                  } as CSSProperties
                }
              >
                <div className="tour-hero-drift">
                  {photos.map((photo, index) => (
                    <div
                      className="tour-hero-tile"
                      key={`${photo.src}-${index}`}
                    >
                      <Image
                        src={photo.src}
                        alt=""
                        fill
                        sizes="(max-width: 600px) 30vw, (max-width: 900px) 25vw, 33vw"
                        style={{ objectPosition: photo.position }}
                        priority={index < 2}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
