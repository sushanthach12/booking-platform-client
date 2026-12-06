"use client";

/**
 * ImageUploader — shared, controlled image upload with ordering.
 *
 *  - File input + drag & drop; dispatches uploadActions.startBulk (saga uploads)
 *  - Merges each newly finished upload into `value` exactly once
 *  - `value[0]` is the cover; "Set as cover" moves a photo to the front
 *  - Fully controlled: the parent owns the URL list and its order
 */

import { ImagePreviewModal } from "@/components/shared/image-preview-modal";
import { PhotoTile } from "@/components/shared/photo-tile";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { cn } from "@/lib/utils";
import { uploadActions } from "@/store/actions/upload.actions";
import { ImagePlus } from "lucide-react";
import { PhotoDropZone, UploadStatus } from "./photo-upload-parts";
import { useCallback, useEffect, useRef, useState } from "react";

export interface ImageUploaderProps {
  /** Current list of uploaded URLs (controlled). First = cover. */
  value: string[];
  /** Called whenever the list changes (add, remove, reorder). */
  onChange: (urls: string[]) => void;
  /** Max number of images allowed. Default: 5 */
  maxImages?: number;
  /** Input accept string. Default: 'image/*' */
  accept?: string;
  /** Whether to allow multiple file selection. Default: true */
  multiple?: boolean;
  /** Shown in the drop zone hint. Default: 'JPG, PNG, WEBP' */
  formatHint?: string;
  /** Disables all interaction */
  disabled?: boolean;
  className?: string;
}

export const ImageUploader = ({
  value,
  onChange,
  maxImages = 5,
  accept = "image/*",
  multiple = true,
  formatHint = "JPG, PNG, WEBP",
  disabled = false,
  className,
}: ImageUploaderProps) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  // URLs that already existed when the current batch started. Anything new in
  // completedUrls after that belongs to this batch.
  const preBatchRef = useRef<Set<string>>(new Set());

  const images = [...new Set(value)].slice(0, maxImages);
  const remaining = maxImages - images.length;
  const {
    completedUrls,
    totalCount,
    batchSettledCount,
    progress,
    status,
    error,
  } = useAppSelector((s) => s.upload);

  // Merge each finished upload in once. Deduping here is what prevents the
  // same URL appearing twice (and both copies vanishing on delete).
  useEffect(() => {
    if (status !== "uploading" && status !== "done") return;
    const incoming = completedUrls.filter(
      (u) => !preBatchRef.current.has(u) && !value.includes(u),
    );
    if (incoming.length === 0) return;
    onChange([...value, ...incoming].slice(0, maxImages));
  }, [completedUrls, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const batchProgress =
    totalCount && totalCount > 0
      ? ((batchSettledCount + (progress ?? 0) / 100) / totalCount) * 100
      : 0;

  const addFiles = useCallback(
    (files: FileList | null) => {
      if (!files || disabled || remaining <= 0) return;
      const allowed = accept.split(",").map((a) => a.trim());
      const accepted = Array.from(files)
        .filter((f) =>
          accept === "image/*"
            ? f.type.startsWith("image/")
            : allowed.includes(f.type),
        )
        .slice(0, remaining);
      if (accepted.length === 0) return;
      preBatchRef.current = new Set(completedUrls);
      dispatch(uploadActions.startBulk(accepted));
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [disabled, remaining, accept, completedUrls, dispatch],
  );

  const removeAt = (url: string) => {
    dispatch(uploadActions.removeImage(url));
    onChange(images.filter((u) => u !== url));
  };

  const makeCover = (url: string) =>
    onChange([url, ...images.filter((u) => u !== url)]);

  const openPicker = () => fileInputRef.current?.click();
  const isUploading = status === "uploading";

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        disabled={disabled}
        onChange={(e) => addFiles(e.target.files)}
      />

      <UploadStatus
        isUploading={isUploading}
        hasError={!!error}
        totalCount={totalCount ?? 0}
        percent={batchProgress}
        onCancel={() => dispatch(uploadActions.abort())}
      />

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, i) => (
            <PhotoTile
              key={url}
              url={url}
              index={i}
              disabled={disabled}
              onOpen={() => setPreviewIndex(i)}
              onMakeCover={() => makeCover(url)}
              onRemove={() => removeAt(url)}
            />
          ))}
          {remaining > 0 && !disabled && (
            <li className="aspect-4/3">
              <button
                type="button"
                onClick={openPicker}
                disabled={isUploading}
                className="flex size-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-foreground/25 text-sm font-medium text-foreground transition-colors outline-none hover:border-primary hover:bg-background-muted focus-visible:ring-[3px] focus-visible:ring-primary/20 disabled:opacity-50"
              >
                <ImagePlus
                  className="size-5 text-muted-foreground"
                  aria-hidden
                />
                Add photos
                <span className="font-normal text-muted-foreground">
                  {remaining} left
                </span>
              </button>
            </li>
          )}
        </ul>
      )}

      {images.length === 0 && !disabled && (
        <PhotoDropZone
          maxImages={maxImages}
          formatHint={formatHint}
          onBrowse={openPicker}
          onFiles={addFiles}
        />
      )}

      <ImagePreviewModal
        open={previewIndex !== null}
        onOpenChange={(open) => !open && setPreviewIndex(null)}
        src={images}
        initialIndex={previewIndex ?? 0}
        alt="Photo preview"
        title={
          previewIndex === 0
            ? "Cover photo"
            : previewIndex !== null
              ? `Photo ${previewIndex + 1}`
              : undefined
        }
      />
    </div>
  );
};
