"use client";

import { LocationSearchInput } from "@/components/search/location-search-input";
import { cn } from "@/lib/utils";
import { reverseGeocode } from "@/lib/utils/place-search";
import type { LatLng, Marker as LeafletMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const L = require("leaflet") as typeof import("leaflet");
// @ts-expect-error – _getIconUrl is internal
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export interface MapLocation {
  latitude: number;
  longitude: number;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface MapPickerInnerProps {
  value: MapLocation;
  onChange: (location: MapLocation) => void;
  className?: string;
  mapHeight?: string;
}

function MapSync({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng, map]);
  return null;
}

function DraggableMarker({
  position,
  onMove,
}: {
  position: [number, number];
  onMove: (lat: number, lng: number) => void;
}) {
  const markerRef = useRef<LeafletMarker>(null);
  useMapEvents({
    click(e) {
      onMove(e.latlng.lat, e.latlng.lng);
    },
  });
  return (
    <Marker
      position={position}
      draggable
      ref={markerRef}
      eventHandlers={{
        dragend() {
          const pos: LatLng | undefined = markerRef.current?.getLatLng();
          if (pos) onMove(pos.lat, pos.lng);
        },
      }}
    />
  );
}

/**
 * Address search plus a draggable pin. Searching uses the app's shared
 * location box (address scope); picking a result or moving the pin fills
 * the postal fields. Flat / landmark (`addressLine2`) is never overwritten.
 */
export function MapPickerInner({
  value,
  onChange,
  className,
  mapHeight = "320px",
}: MapPickerInnerProps) {
  const [searchValue, setSearchValue] = useState("");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  /** Latest pin lookup; a newer drag aborts it so a stale address never lands. */
  const reverseRef = useRef<AbortController | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  useEffect(() => () => reverseRef.current?.abort(), []);

  const handleMarkerMove = useCallback(async (lat: number, lng: number) => {
    reverseRef.current?.abort();
    const controller = new AbortController();
    reverseRef.current = controller;
    // Move the pin straight away; the address follows when the lookup returns.
    onChangeRef.current({ ...valueRef.current, latitude: lat, longitude: lng });
    setIsGeocoding(true);
    try {
      const address = await reverseGeocode(lat, lng, controller.signal);
      if (controller.signal.aborted || !address) return;
      onChangeRef.current({ ...valueRef.current, ...address, latitude: lat, longitude: lng });
      if (address.addressLine1) setSearchValue(address.addressLine1);
    } catch {
      // Aborted or offline: the pin still moved; the host can type the address.
    } finally {
      if (!controller.signal.aborted) setIsGeocoding(false);
    }
  }, []);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <LocationSearchInput
        scope="address"
        value={searchValue}
        onChange={setSearchValue}
        onSelect={(_, coords, suggestion) => {
          if (!coords || !suggestion) return;
          reverseRef.current?.abort();
          setIsGeocoding(false);
          onChangeRef.current({
            ...valueRef.current,
            ...suggestion.address,
            latitude: coords.lat,
            longitude: coords.lng,
          });
        }}
        placeholder="Search your street, building or area"
        inputClassName="h-12 rounded-xl border-input bg-card text-base font-normal shadow-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15"
      />

      {/* `isolate` keeps Leaflet's z-indexed panes under the search popover. */}
      <div
        className="relative isolate overflow-hidden rounded-[18px] border border-border"
        style={{ height: mapHeight }}
      >
        <MapContainer
          center={[value.latitude, value.longitude]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
          zoomControl={true}
          attributionControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            maxZoom={19}
          />
          <MapSync lat={value.latitude} lng={value.longitude} />
          <DraggableMarker
            position={[value.latitude, value.longitude]}
            onMove={handleMarkerMove}
          />
        </MapContainer>
        <div
          role="status"
          className="pointer-events-none absolute bottom-3 left-1/2 z-1000 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-surface-inverse px-3 py-1.5 text-xs text-surface-inverse-foreground shadow-md"
        >
          {isGeocoding ? (
            <>
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
              Finding the address…
            </>
          ) : (
            "Drag the pin or tap the map to move it"
          )}
        </div>
      </div>
    </div>
  );
}
