import { HostGuard } from "@/components/dashboard/host-guard";
import { HostPropertyEditTemplate } from "@/components/host/templates/host-property-edit-template";

interface EditListingPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ section?: string | string[] }>;
}

/** Edit a listing. `?section=amenities` opens that section first. */
export default async function EditListingPage({
  params,
  searchParams,
}: EditListingPageProps) {
  const { id } = await params;
  const { section } = await searchParams;

  return (
    <HostGuard>
      <HostPropertyEditTemplate
        propertyId={id}
        initialData={null}
        initialSection={typeof section === "string" ? section : undefined}
      />
    </HostGuard>
  );
}
