import { HostPropertyEditView } from "@/components/host/host-property-edit-view";
import type { IBecomeHostPropertyFormData } from "@/domain/entities";

interface HostPropertyEditTemplateProps {
  propertyId: string;
  initialData: IBecomeHostPropertyFormData | null;
  /** Key of the section to open first, e.g. "amenities". */
  initialSection?: string;
}

/** Server composition for the edit-listing page. */
export function HostPropertyEditTemplate({
  propertyId,
  initialData,
  initialSection,
}: HostPropertyEditTemplateProps) {
  return (
    <HostPropertyEditView
      propertyId={propertyId}
      initialData={initialData}
      initialSection={initialSection}
    />
  );
}
