export type PaymentMethod = "online" | "pay_at_checkin";

export interface BookingRequest {
  propertyId: string;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  specialRequests?: string;
  idempotencyKey: string;
  paymentMethod: PaymentMethod;
  quoteToken?: string;
}

export interface BookingResponse {
  bookingId: string;
  bookingNumber: string;
  paymentLink: string;
  paymentSessionId: string;
}

export interface CheckoutPreviewParams {
  propertyId: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  guestCount: number;
  roomId?: string;
}

export interface CheckoutLineItem {
  type: "base" | "cleaning_fee" | "service_fee" | "discount" | "tax";
  label: string;
  amount: number;
}

export interface CheckoutBreakdown {
  basePricePerNight: number;
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  taxRate: number;
  taxAmount: number;
  totalDiscount: number;
  grandTotal: number;
  currency: string;
  lineItems: CheckoutLineItem[];
}

export interface CheckoutPropertyMeta {
  cancellationPolicy: string;
  checkInTime: string;
  checkOutTime: string;
  maxGuests: number;
}

export interface CheckoutPreviewResponse {
  quoteToken: string;
  propertyId: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfNights: number;
  guestCount: number;
  breakdown: CheckoutBreakdown;
  property: CheckoutPropertyMeta | null;
  expiresAt: string;
  availability: { available: boolean };
}

export interface BookingQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  /** Only bookings of this listing. */
  propertyId?: string;
  /** Inclusive window start (YYYY-MM-DD). Overlap filter — keeps spanning stays. */
  startDate?: string;
  /** Inclusive window end (YYYY-MM-DD). */
  endDate?: string;
  sortBy?: "createdAt" | "checkInDate" | "checkOutDate";
  sortOrder?: "asc" | "desc";
}

/** What a host can do to a booking from the reservations list. */
export type HostBookingDecision = "accepted" | "declined" | "cancelled";
