import type { Metadata } from "next";
import { PublicBookingPage } from "../../../components/public-booking-page";

export const metadata: Metadata = {
  title: "Reservas online",
  description: "Consultá disponibilidad y reservá una mesa.",
};

export default async function PublicBookingRoute({ params }: { params: Promise<{ restaurantSlug: string }> }) {
  const { restaurantSlug } = await params;
  return <PublicBookingPage restaurantSlug={restaurantSlug} />;
}
