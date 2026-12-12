"use client";

import { useEffect, useState } from "react";
import { ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useT } from "@repo/i18n/client";
import { Button } from "@repo/ui-web/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui-web/components/dialog";
import { Skeleton } from "@repo/ui-web/components/skeleton";
import { Slider } from "@repo/ui-web/components/slider";
import { toast } from "@repo/ui-web/components/sonner";
import { Spinner } from "@repo/ui-web/components/spinner";
import { clampOffset, cropImage, type CropState } from "@/utils/crop-image";
import { ImageCropFrame, MAX_ZOOM, MIN_ZOOM } from "./image-crop-frame";

// The largest frame that fits the dialog
const MAX_FRAME = { width: 320, height: 360 };

function frameSize(aspect: number): CropState["frame"] {
  return aspect >= MAX_FRAME.width / MAX_FRAME.height
    ? { width: MAX_FRAME.width, height: Math.round(MAX_FRAME.width / aspect) }
    : { width: Math.round(MAX_FRAME.height * aspect), height: MAX_FRAME.height };
}

// Shown after a photo is picked and before it uploads: drag to re-center, zoom to resize.
// Apply hands back the cropped file; the caller mounts it per file (key) so it starts fresh.
export function ImageCropDialog({
  file,
  aspect,
  round = false,
  onCancel,
  onConfirm,
}: {
  file: File;
  // Width / height of where the image shows (e.g. 1 for the avatar)
  aspect: number;
  round?: boolean;
  onCancel: () => void;
  onConfirm: (cropped: File) => void;
}) {
  const { t } = useT();
  const [loaded, setLoaded] = useState<{ image: ImageBitmap; url: string } | null>(null);
  const [crop, setCrop] = useState<CropState>(() => ({
    frame: frameSize(aspect),
    zoom: MIN_ZOOM,
    offset: { x: 0, y: 0 },
  }));
  const [isCropping, setIsCropping] = useState(false);

  // Decoded once for both the preview (url) and the canvas crop (bitmap)
  useEffect(() => {
    let cancelled = false;
    let bitmap: ImageBitmap | undefined;
    const url = URL.createObjectURL(file);

    createImageBitmap(file)
      .then((image) => {
        bitmap = image;
        if (!cancelled) {
          setLoaded({ image, url });
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error(t("errors.upload.INVALID_FILE.title"), {
            description: t("errors.upload.INVALID_FILE.message"),
          });
          onCancel();
        }
      });

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
      bitmap?.close();
    };
  }, [file, onCancel, t]);

  function handleOpenChange(open: boolean) {
    if (!open) {
      onCancel();
    }
  }

  function handleZoomChange([zoom = MIN_ZOOM]: number[]) {
    if (loaded) {
      const next = { ...crop, zoom };
      setCrop({ ...next, offset: clampOffset(loaded.image, next) });
    }
  }

  async function handleApply() {
    if (!loaded) {
      return;
    }
    setIsCropping(true);
    try {
      onConfirm(await cropImage(loaded.image, crop, file));
    } catch {
      toast.error(t("errors.upload.FAILED.title"), {
        description: t("errors.upload.FAILED.message"),
      });
      setIsCropping(false);
    }
  }

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("imageUpload.crop.title")}</DialogTitle>
          <DialogDescription>{t("imageUpload.crop.description")}</DialogDescription>
        </DialogHeader>
        {loaded ? (
          <ImageCropFrame
            image={loaded.image}
            url={loaded.url}
            round={round}
            crop={crop}
            onCropChange={setCrop}
          />
        ) : (
          <Skeleton className="mx-auto" style={crop.frame} />
        )}
        <div className="flex items-center gap-3">
          <ZoomOutIcon className="size-4 shrink-0 text-muted-foreground" />
          <Slider
            aria-label={t("imageUpload.crop.zoom")}
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={[crop.zoom]}
            disabled={!loaded}
            onValueChange={handleZoomChange}
          />
          <ZoomInIcon className="size-4 shrink-0 text-muted-foreground" />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t("imageUpload.crop.cancel")}
          </Button>
          <Button type="button" disabled={!loaded || isCropping} onClick={handleApply}>
            {isCropping && <Spinner />}
            {t("imageUpload.crop.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
