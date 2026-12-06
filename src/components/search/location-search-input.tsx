"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Loader2, MapPin, Search, X } from "lucide-react";
import {
  type PlaceSearchScope,
  type PlaceSuggestion,
  searchPlaces,
} from "@/lib/utils/place-search";
import { useCallback, useRef, useState } from "react";

type Suggestion = PlaceSuggestion;

export interface LocationCoords {
  lat: number;
  lng: number;
}

export interface LocationSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  /**
   * Fired when a suggestion is picked, with its coordinates and the full
   * result (postal parts included, for address forms).
   */
  onSelect?: (
    value: string,
    coords?: LocationCoords,
    suggestion?: PlaceSuggestion,
  ) => void;
  /**
   * `place` (default) finds towns and areas, for searching stays. `address`
   * finds streets and buildings too, for placing a listing.
   */
  scope?: PlaceSearchScope;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
  /** Extra classes merged onto the inner `<Input>` (e.g. borderless hero style). */
  inputClassName?: string;
  /** Show the leading search icon. Defaults to true. */
  showSearchIcon?: boolean;
  /**
   * Extra classes merged onto the suggestions popover. Use to widen it past the
   * trigger width when the input lives in a narrow cell (e.g. the hero bar).
   */
  popoverClassName?: string;
  /**
   * Gap (px) between the input and the popover. Increase it so the dropdown
   * clears a tall surrounding container, e.g. the hero search bar. Defaults to 6.
   */
  popoverSideOffset?: number;
  /** `id` for the inner input, so an external `<label htmlFor>` can name it. */
  inputId?: string;
}

/**
 * The app's one location search box: type-ahead suggestions from the shared
 * place lookup, keyboard navigation, and a clear button. Used by the guest
 * search bars, the profile form and the listing location step.
 */
export function LocationSearchInput({
  value,
  onChange,
  onSelect,
  onClear,
  placeholder = "Where are you going?",
  className,
  inputClassName,
  showSearchIcon = true,
  popoverClassName,
  popoverSideOffset = 6,
  inputId,
  scope = "place",
}: LocationSearchInputProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const justSelectedRef = useRef(false);
  /** In-flight lookup; aborted when a newer query starts so old results never land. */
  const requestRef = useRef<AbortController | null>(null);

  const runSearch = useCallback(async (query: string) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setIsSearching(true);
    setOpen(true);
    let results: Suggestion[] = [];
    try {
      results = await searchPlaces(query, controller.signal, scope);
    } catch {
      // Aborted or offline: fall through to an empty list; typed text still searches.
    }
    if (controller.signal.aborted) return;
    setSuggestions(results);
    setIsSearching(false);
    setSearchAttempted(true);
  }, [scope]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (justSelectedRef.current) return;
    const v = e.target.value;
    onChange(v);
    setActiveIdx(-1);
    setSuggestions([]);
    setSearchAttempted(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    requestRef.current?.abort();

    if (v.length < 2) {
      setOpen(false);
      setIsSearching(false);
      return;
    }

    debounceRef.current = setTimeout(() => void runSearch(v), 250);
  };

  const selectSuggestion = (s: Suggestion) => {
    justSelectedRef.current = true;
    requestRef.current?.abort();
    onChange(s.mainText);
    setSuggestions([]);
    setOpen(false);
    setIsSearching(false);
    setSearchAttempted(false);
    setActiveIdx(-1);
    requestAnimationFrame(() => {
      justSelectedRef.current = false;
      onSelect?.(s.mainText, { lat: s.lat, lng: s.lng }, s);
    });
  };

  const clearInput = () => {
    onChange("");
    setSuggestions([]);
    setOpen(false);
    setIsSearching(false);
    setSearchAttempted(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    requestRef.current?.abort();
    inputRef.current?.focus();
    onClear?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || !suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      selectSuggestion(suggestions[activeIdx]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const hasContent = isSearching || suggestions.length > 0 || searchAttempted;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className={cn("relative flex items-center", className)}>
          {showSearchIcon && (
            <Search className="absolute left-3 size-4 text-muted-foreground pointer-events-none z-10" />
          )}
          <Input
            ref={inputRef}
            id={inputId}
            type="text"
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={() => hasContent && setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder={placeholder}
            autoComplete="off"
            aria-label={inputId ? undefined : "Search location"}
            aria-autocomplete="list"
            aria-expanded={open}
            className={cn(
              "pr-9 rounded-2xl border-border bg-background text-sm font-medium text-foreground placeholder:text-muted-foreground hover:border-primary/30 focus-visible:border-primary/40 focus-visible:ring-primary/10",
              showSearchIcon ? "pl-9" : "pl-3",
              inputClassName,
            )}
          />
          {isSearching ? (
            <Loader2 className="absolute right-3 size-4 text-muted-foreground animate-spin" />
          ) : value ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={clearInput}
              className="absolute right-2 text-muted-foreground hover:text-foreground hover:bg-transparent"
              aria-label="Clear location"
            >
              <X className="size-4" />
            </Button>
          ) : null}
        </div>
      </PopoverAnchor>

      <PopoverContent
        align="start"
        sideOffset={popoverSideOffset}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={cn(
          "p-0 w-(--radix-popover-trigger-width) rounded-xl border-border shadow-xl overflow-hidden",
          popoverClassName,
        )}
      >
        {isSearching ? (
          <div className="px-4 py-3 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex flex-col gap-1.5">
                <Skeleton className="h-3 w-3/5" />
                <Skeleton className="h-2.5 w-4/5 opacity-60" />
              </div>
            ))}
          </div>
        ) : suggestions.length > 0 ? (
          <ul role="listbox">
            {suggestions.map((s, i) => (
              <li key={s.placeId} role="option" aria-selected={i === activeIdx}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectSuggestion(s);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-3 flex items-start gap-3 transition-colors border-b border-border/40 last:border-0",
                    i === activeIdx ? "bg-primary/10" : "hover:bg-muted/60",
                  )}
                >
                  <MapPin className="size-4 text-primary mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {s.mainText}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {s.secondaryText}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        ) : searchAttempted ? (
          <div className="px-4 py-5 text-center">
            <p className="text-sm font-medium text-foreground">
              No places found
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {scope === "address"
                ? "Try the street or area name, or drop the pin on the map"
                : "Try a different city or area"}
            </p>
          </div>
        ) : null}

        {!isSearching && (suggestions.length > 0 || searchAttempted) && (
          <div className="px-4 py-1.5 bg-muted/50 border-t border-border/50">
            <p className="text-[10px] text-muted-foreground">
              ©{" "}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                OpenStreetMap
              </a>{" "}
              contributors
            </p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
