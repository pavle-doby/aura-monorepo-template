"use client";

import { useRef } from "react";
import Image from "next/image";
import { cn } from "@repo/ui-web/lib/utils";
import { clampOffset, cropScale, type CropState } from "@/utils/crop-image";

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
const WHEEL_ZOOM_STEP = 0.002;

// The photo inside a frame shaped like where it shows: drag to re-center, scroll to zoom.
// The image always covers the frame, so the crop never has empty edges.
export function ImageCropFrame({
  image,
  url,
  round,
  crop,
  onCropChange,
}: {
  image: ImageBitmap;
  url: string;
  // Round mask for the avatar
  round: boolean;
  crop: CropState;
  onCropChange: (crop: CropState) => void;
}) {
  // Pointer position minus the offset when the drag started
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const scale = cropScale(image, crop);
  const width = image.width * scale;
  const height = image.height * scale;

  function update(next: Partial<CropState>) {
    const merged = { ...crop, ...next };
    onCropChange({ ...merged, offset: clampOffset(image, merged) });
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { x: event.clientX - crop.offset.x, y: event.clientY - crop.offset.y };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) {
      return;
    }
    update({
      offset: { x: event.clientX - dragStart.current.x, y: event.clientY - dragStart.current.y },
    });
  }

  function handlePointerUp() {
    dragStart.current = null;
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    const zoom = crop.zoom - event.deltaY * WHEEL_ZOOM_STEP;
    update({ zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)) });
  }

  return (
    <div
      className={cn(
        "relative mx-auto cursor-grab touch-none overflow-hidden bg-muted select-none active:cursor-grabbing",
        round ? "rounded-full" : "rounded-md"
      )}
      style={{ width: crop.frame.width, height: crop.frame.height }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
    >
      <Image
        src={url}
        alt=""
        width={Math.round(width)}
        height={Math.round(height)}
        unoptimized
        draggable={false}
        className="pointer-events-none absolute max-w-none"
        style={{
          width,
          height,
          left: (crop.frame.width - width) / 2 + crop.offset.x,
          top: (crop.frame.height - height) / 2 + crop.offset.y,
        }}
      />
    </div>
  );
}
