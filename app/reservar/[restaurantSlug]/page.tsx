import type { Metadata, Viewport } from "next";
import { PublicBookingPage } from "../../../components/public-booking-page";

export const metadata: Metadata = {
  title: "Reservas online",
  description: "Consultá disponibilidad y reservá una mesa.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#11100E",
};

export default async function PublicBookingRoute({ params }: { params: Promise<{ restaurantSlug: string }> }) {
  const { restaurantSlug } = await params;
  return <PublicBookingPage restaurantSlug={restaurantSlug} />;
}
