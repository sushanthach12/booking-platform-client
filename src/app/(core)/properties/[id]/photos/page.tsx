import { notFound } from "next/navigation";
import { getPropertyUseCase } from "@/domain/di";
import { mapPropertyToDetailView } from "@/lib/utils/map-property";
import PhotoTour from "@/components/property/photo-tour";
import type { Metadata } from "next";

interface PropertyPhotosPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = { title: "Photos" };

/** All photos of one listing, with a full-screen viewer. */
export default async function PropertyPhotosPage({
  params,
}: PropertyPhotosPageProps) {
  const { id } = await params;
  const propertyUseCase = getPropertyUseCase();
  const property = await propertyUseCase.getPropertyById(id);

  if (!property) notFound();

  const viewState = mapPropertyToDetailView(property);

  return (
    <PhotoTour
      propertyId={id}
      images={viewState.images}
      title={viewState.title}
    />
  );
}
