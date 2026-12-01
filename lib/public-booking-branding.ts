export function bookingLogoUrl(path: string | null | undefined, apiUrl: string) {
  if (!path?.startsWith("/uploads/restaurants/booking-logos/")) return null;
  return apiUrl.startsWith("/") ? path : new URL(path, apiUrl).href;
}
