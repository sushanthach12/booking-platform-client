import { HostGuard } from "@/components/dashboard/host-guard";
import { ReservationsView } from "@/components/dashboard/host/reservations/reservations-view";
import { DEFAULT_TAB, isReservationTab } from "@/components/dashboard/host/reservations/utils/reservation-filters";

/** Host reservations; `?tab=requests` opens straight on the requests waiting for a reply. */
export default async function HostReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  return (
    <HostGuard>
      <ReservationsView initialTab={isReservationTab(tab) ? tab : DEFAULT_TAB} />
    </HostGuard>
  );
}
