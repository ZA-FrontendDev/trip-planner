import { DesignTripClient } from "@/components/site/design-trip-client";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import {
  DEPARTURE_CITIES,
  DESTINATIONS,
  type TravelClass,
} from "@/lib/trip-options";

export default async function DesignTripPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const destination =
    typeof params.destination === "string" &&
    DESTINATIONS.includes(params.destination)
      ? params.destination
      : undefined;
  const departureCity =
    typeof params.departureCity === "string" &&
    DEPARTURE_CITIES.includes(params.departureCity)
      ? params.departureCity
      : undefined;
  const travelClass: TravelClass | undefined =
    params.travelClass === "business" || params.travelClass === "economy"
      ? params.travelClass
      : undefined;
  const duration = Number(params.duration);
  const preferredDuration =
    Number.isInteger(duration) && duration >= 1 && duration <= 30
      ? duration
      : 7;
  return (
    <main id="top" className="travel-site">
      <Navbar />
      <DesignTripClient
        key={`${destination}-${departureCity}-${travelClass}-${preferredDuration}`}
        initialTrip={{ destination, departureCity, travelClass }}
        preferredDuration={preferredDuration}
      />
      <Footer />
    </main>
  );
}
