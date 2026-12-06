"use client";

import { MAX_LISTING_PHOTOS } from "@/constant/app.constant";
import { ImagePreviewModal } from "@/components/shared/image-preview-modal";
import { PhotoTile } from "@/components/shared/photo-tile";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { cn } from "@/lib/utils";
import { uploadActions } from "@/store/actions/upload.actions";
import {
  AddPhotoTile,
  describeSkipped,
  PhotoDropZone,
  UploadStatus,
} from "./photo-upload-parts";
import { useCallback, useEffect, useRef, useState } from "react";

export interface ImageUploaderProps {
  /** Current list of uploaded URLs (controlled). First = cover. */
  value: string[];
  /** Called whenever the list changes (add, remove, reorder). */
  onChange: (urls: string[]) => void;
  /** Max number of images allowed. Default: MAX_LISTING_PHOTOS (20) */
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

/**
 * Controlled photo uploader: drag/drop or browse, saga-backed uploads merged
 * into `value` once each, and `value[0]` is the cover ("Set as cover").
 */
export const ImageUploader = ({
  value,
  onChange,
  maxImages = MAX_LISTING_PHOTOS,
  accept = "image/*",
  multiple = true,
  formatHint = "JPG, PNG, WEBP",
  disabled = false,
  className,
}: ImageUploaderProps) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  // Why some chosen files were left out (limit reached / not an image).
  const [skippedNotice, setSkippedNotice] = useState<string | null>(null);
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
      if (!files || disabled) return;
      const all = Array.from(files);
      const allowed = accept.split(",").map((a) => a.trim());
      const images = all.filter((f) =>
        accept === "image/*"
          ? f.type.startsWith("image/")
          : allowed.includes(f.type),
      );
      const accepted = images.slice(0, Math.max(remaining, 0));
      setSkippedNotice(
        describeSkipped(
          all.length - images.length,
          images.length - accepted.length,
          maxImages,
        ),
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (accepted.length === 0) return;
      preBatchRef.current = new Set(completedUrls);
      dispatch(uploadActions.startBulk(accepted));
    },
    [disabled, remaining, accept, maxImages, completedUrls, dispatch],
  );

  const removeAt = (url: string) => {
    setSkippedNotice(null);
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

      {skippedNotice && (
        <p
          role="status"
          className="rounded-2xl border border-warm-accent/40 bg-warm-accent-subtle px-4 py-3 text-sm text-foreground"
        >
          {skippedNotice}
        </p>
      )}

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
            <AddPhotoTile
              remaining={remaining}
              disabled={isUploading}
              onClick={openPicker}
            />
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
