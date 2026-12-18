import { Mail, MapPin, Phone, Plus, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { travelImages } from "@/lib/travel-images";

export const metadata: Metadata = {
  title: "Get in touch | PakTrips",
  description:
    "Have a trip in mind? Talk to PakTrips about destinations, travel plans, and your next northern Pakistan adventure.",
};

const faqs = [
  [
    "Where should I start?",
    "Start with Design My Trip. Choose your destination, dates, and preferences to see an itinerary. If you are still deciding, send us a message with the kind of trip you have in mind.",
  ],
  [
    "Can I personalize my itinerary?",
    "Yes. Your itinerary preview lets you explore hotel, room, and vehicle options before submitting a booking request. Review your updated total as you make changes.",
  ],
  [
    "Does viewing an itinerary create a booking?",
    "No. You can explore a trip preview first. A booking request is created when you select Book on the itinerary page.",
  ],
  [
    "Is my booking confirmed immediately?",
    "New bookings are submitted as pending requests. Our team reviews the arrangements before confirming the trip. Contact us if you need help with an existing request.",
  ],
  [
    "What should I include in my message?",
    "Your preferred destination, approximate dates, group size, and any special requirements are a great starting point. You do not need to have every detail figured out.",
  ],
];

export default function ContactPage() {
  return (
    <main id="top" className="travel-site">
      <Navbar />
      <PageHero
        eyebrow="Every adventure starts with a hello"
        title={
          <>
            Big ideas.
            <br />
            <em>Let’s talk.</em>
          </>
        }
        description="A question, a dream destination, or a trip you have been putting off. We would love to hear what you have in mind."
        image={travelImages.lake}
      />
      <section className="travel-section travel-container travel-contact-grid">
        <Reveal className="travel-contact-aside">
          <p className="travel-eyebrow">A real conversation</p>
          <h2>
            A little help.
            <br />
            <span>A lot of possibility.</span>
          </h2>
          <p>
            Not sure where to go or what to choose? Tell us about your kind of
            adventure. We&apos;ll help you find a starting point.
          </p>
          <div className="travel-contact-details">
            <div className="travel-contact-detail">
              <Mail size={21} />
              <div>
                <span>Drop us a line</span>
                <a href="mailto:info@paktrips.pk">info@paktrips.pk</a>
              </div>
            </div>
            <div className="travel-contact-detail">
              <Phone size={21} />
              <div>
                <span>Give us a call</span>
                <a href="tel:+923001234567">+92 300 1234567</a>
              </div>
            </div>
            <div className="travel-contact-detail">
              <MapPin size={21} />
              <div>
                <span>Find us here</span>
                <p>
                  F-7 Markaz, Islamabad
                  <br />
                  Pakistan
                </p>
              </div>
            </div>
          </div>
          <div className="travel-contact-note">
            Still exploring? That&apos;s a good place to be. You can preview a
            trip before sending a booking request.
          </div>
          <a className="travel-text-link" href="https://wa.me/923001234567">
            Say hello on WhatsApp <ArrowUpRight size={18} />
          </a>
        </Reveal>
        <Reveal delay={100}>
          <ContactForm />
        </Reveal>
      </section>
      <section className="travel-faq-section">
        <div className="travel-container travel-faq-grid">
          <Reveal>
            <p className="travel-eyebrow">Good to know</p>
            <h2>
              A few things
              <br />
              <span>you might be wondering.</span>
            </h2>
          </Reveal>
          <Reveal className="travel-faq-list">
            {faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={19} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  );
}
