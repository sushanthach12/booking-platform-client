"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ImagePlus, Loader2, XCircle } from "lucide-react";
import { useState } from "react";

interface UploadStatusProps {
  isUploading: boolean;
  hasError: boolean;
  totalCount: number;
  /** 0–100 across the current batch. */
  percent: number;
  onCancel: () => void;
}

/** Batch progress bar (with Cancel) and the upload failure notice. */
export function UploadStatus({
  isUploading,
  hasError,
  totalCount,
  percent,
  onCancel,
}: UploadStatusProps) {
  return (
    <>
      {isUploading && (
        <div
          role="status"
          className="flex items-center gap-4 rounded-2xl border border-border bg-background-muted p-4"
        >
          <Loader2
            className="size-5 shrink-0 animate-spin text-primary"
            aria-hidden
          />
          <div className="flex-1">
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-medium text-foreground">
                Uploading {totalCount === 1 ? "photo" : `${totalCount} photos`}…
              </span>
              <span className="tabular-nums text-muted-foreground">
                {Math.round(percent)}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-border">
              <div
                className="h-full bg-primary transition-[width] duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            Cancel
          </Button>
        </div>
      )}
      {hasError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <XCircle className="size-5 shrink-0" aria-hidden />
          <p>
            Some photos didn&apos;t upload. Check your connection and add them
            again.
          </p>
        </div>
      )}
    </>
  );
}

interface PhotoDropZoneProps {
  maxImages: number;
  formatHint: string;
  onBrowse: () => void;
  onFiles: (files: FileList | null) => void;
}

/** Empty state: one large target for drag-and-drop or click-to-browse. */
export function PhotoDropZone({
  maxImages,
  formatHint,
  onBrowse,
  onFiles,
}: PhotoDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  return (
    <button
      type="button"
      onClick={onBrowse}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        onFiles(e.dataTransfer.files);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed px-6 py-14 text-center transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20",
        isDragging
          ? "border-primary bg-background-muted"
          : "border-foreground/25 hover:border-primary hover:bg-background-muted",
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full border border-border bg-card">
        <ImagePlus className="size-5 text-foreground" aria-hidden />
      </span>
      <span>
        <span className="block text-base font-medium text-foreground">
          Drag photos here or browse
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">
          Up to {maxImages} photos · {formatHint}
        </span>
      </span>
    </button>
  );
}

/** Plain-language reason for files that were chosen but not uploaded. */
export function describeSkipped(
  notImages: number,
  overLimit: number,
  max: number,
): string | null {
  const parts: string[] = [];
  if (overLimit > 0)
    parts.push(
      `${overLimit} ${overLimit === 1 ? "photo wasn't" : "photos weren't"} added because a listing can have up to ${max}. Remove one to make room.`,
    );
  if (notImages > 0)
    parts.push(
      `${notImages} ${notImages === 1 ? "file isn't an image" : "files aren't images"}, so ${notImages === 1 ? "it was" : "they were"} skipped.`,
    );
  return parts.length ? parts.join(" ") : null;
}

/** Grid tile that opens the file picker while there's room for more photos. */
export function AddPhotoTile({
  remaining,
  disabled,
  onClick,
}: {
  remaining: number;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <li className="aspect-4/3">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="flex size-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-foreground/25 text-sm font-medium text-foreground transition-colors outline-none hover:border-primary hover:bg-background-muted focus-visible:ring-[3px] focus-visible:ring-primary/20 disabled:opacity-50"
      >
        <ImagePlus className="size-5 text-muted-foreground" aria-hidden />
        Add photos
        <span className="font-normal text-muted-foreground">
          {remaining} left
        </span>
      </button>
    </li>
  );
}
