import type {
  BookingQueryParams,
  BookingRequest,
  BookingResponse,
  CheckoutPreviewParams,
  CheckoutPreviewResponse,
  HostBookingDecision,
} from "@/domain/entities";

export interface IBookingRepository {
  previewCheckout(
    params: CheckoutPreviewParams,
  ): Promise<CheckoutPreviewResponse>;
  checkAvailability(params: {
    propertyId: string;
    checkInDate: string;
    checkOutDate: string;
  }): Promise<{ available: boolean; message?: string }>;
  createBooking(request: BookingRequest): Promise<BookingResponse>;
  getBookings(params?: BookingQueryParams): Promise<unknown[]>;
  getHostBookings(
    params?: BookingQueryParams,
  ): Promise<{ bookings: unknown[]; total: number }>;
  getBookingDetails(bookingId: string): Promise<unknown | null>;
  updateHostBookingStatus(
    bookingId: string,
    status: HostBookingDecision,
    reason?: string,
  ): Promise<void>;
  getBookingStatus(
    bookingId: string,
  ): Promise<{ status: string; paymentStatus: string } | null>;
  cancelBooking(bookingId: string, reason?: string): Promise<void>;
  retryPayment(
    bookingId: string,
  ): Promise<{ paymentSessionId: string; paymentLink: string }>;
  getPropertyAvailability(
    propertyId: string,
    year: number,
    month: number,
  ): Promise<string[]>;
}
