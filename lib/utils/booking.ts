import type { Booking, BookingService } from "@/lib/types/api";

export interface BookingServiceSummary {
  services: BookingService[];
  title: string;
  durationMinutes: number;
  totalPrice: number;
}

/**
 * Bookings can contain several services (`services`). Older responses
 * returned a single `service`, so fall back to it when the array is absent.
 */
export function getBookingServices(
  booking: Pick<Booking, "services" | "service">,
): BookingService[] {
  if (booking.services && booking.services.length > 0) {
    return booking.services;
  }
  return booking.service ? [booking.service] : [];
}

export function summarizeBookingServices(
  booking: Pick<Booking, "services" | "service">,
): BookingServiceSummary {
  const services = getBookingServices(booking);

  return {
    services,
    title:
      services.length > 0
        ? services.map((service) => service.title).join(", ")
        : "Unknown Service",
    durationMinutes: services.reduce(
      (sum, service) => sum + (service.durationMinutes || 0),
      0,
    ),
    totalPrice: services.reduce(
      (sum, service) => sum + (parseFloat(service.price) || 0),
      0,
    ),
  };
}
