"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AppLogo } from "@/components/shared/app-logo";

export function Navbar() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const open = menuPath === pathname;
  const overlay = pathname === "/" && !scrolled && !open;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 35);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuPath(null);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  return (
    <header className={`travel-nav ${overlay ? "is-overlay" : "is-solid"}`}>
      <div className="travel-container travel-nav-inner">
        <AppLogo
          href="/"
          priority
          className={`travel-nav-logo ${overlay ? "on-dark" : ""}`}
          imageClassName="h-9 w-auto sm:h-10"
        />
        <nav className="travel-desktop-nav" aria-label="Main navigation">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
            Home
          </Link>
          <Link href="/#destinations">Destinations</Link>
          <Link href="/#journeys">Our journeys</Link>
          <Link
            href="/about"
            aria-current={pathname === "/about" ? "page" : undefined}
          >
            Our story
          </Link>
          <Link
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
          >
            Contact
          </Link>
        </nav>
        <div className="travel-nav-actions">
          <Link href="/design-trip" className="travel-button travel-nav-cta">
            Plan my trip <ArrowUpRight size={16} />
          </Link>
          <button
            ref={menuButton}
            className="travel-menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls={open ? "travel-mobile-menu" : undefined}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setMenuPath(open ? null : pathname)}
          >
            {open ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="travel-mobile-menu"
          className="travel-mobile-menu"
          aria-label="Mobile navigation"
        >
          {[
            ["Home", "/"],
            ["Destinations", "/#destinations"],
            ["Our journeys", "/#journeys"],
            ["Our story", "/about"],
            ["Contact", "/contact"],
          ].map(([label, href]) => (
            <Link key={label} href={href} onClick={() => setMenuPath(null)}>
              {label}
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
