import Image from "next/image";
import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  image,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  image: string;
}) {
  return (
    <section className="travel-page-hero">
      <Image src={image} alt="Mountain landscape" fill priority sizes="100vw" />
      <div className="travel-container hero-enter">
        <p className="travel-eyebrow light">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
