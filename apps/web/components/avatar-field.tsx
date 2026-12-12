"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { CropIcon, ImageIcon, Trash2Icon, UploadIcon } from "lucide-react";
import {
  getGetUserSelfQueryKey,
  useCompleteUserImageUpload,
  useDeleteUserImage,
  useGetUserSelf,
  useInitializeUserImageUpload,
  useQueryClient,
  type User,
} from "@repo/api-client";
import { USER_IMAGE_UPLOAD_RULES, type InitializeImageUploadReq } from "@repo/contract";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingAction } from "@repo/shared";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui-web/components/avatar";
import { Button } from "@repo/ui-web/components/button";
import { Field, FieldDescription, FieldLabel } from "@repo/ui-web/components/field";
import { toast } from "@repo/ui-web/components/sonner";
import { Spinner } from "@repo/ui-web/components/spinner";
import { uploadAccept, useImageUpload } from "@/hooks/use-image-upload";
import { r2Adapter } from "@/adapters";
import { ConfirmRemoveDialog } from "@/components/confirm-remove-dialog";
import { ImageCropDialog } from "@/components/image-crop";
import { OPTIMIZE_UPLOADED_IMAGES } from "@/utils/consts";

const KIND = "avatar";
const RULES = USER_IMAGE_UPLOAD_RULES[KIND];

// The user's avatar. It saves on its own as soon as the file is uploaded, apart from any form
// around it (like a profile photo elsewhere): there's nothing to Cancel back to.
export function AvatarField({ id, label }: { id: string; label: string }) {
  const { t } = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  // A picked (or re-opened) photo waiting in the crop dialog
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isLoadingCurrent, setIsLoadingCurrent] = useState(false);
  const queryClient = useQueryClient();
  const { data: user } = useGetUserSelf();
  const { mutateAsync: initializeUpload } = useInitializeUserImageUpload();
  const { mutateAsync: completeUpload, isPending: isSaving } = useCompleteUserImageUpload();
  const { mutateAsync: deleteImage, isPending: isDeleting } = useDeleteUserImage();
  const { handleErrorAction } = useErrorHandlingAction({
    t: t as (key: string) => string,
    showToastError: ({ title, description }) => toast.error(title, { description }),
  });
  const initialize = useCallback(
    (data: InitializeImageUploadReq) => initializeUpload({ pathParams: { kind: KIND }, data }),
    [initializeUpload]
  );
  const { upload, isUploading, progress } = useImageUpload(initialize, RULES);
  const isBusy = isUploading || isSaving || isDeleting || isLoadingCurrent;
  const imageUrl = user?.avatarUrl;
  const uploadLabel =
    progress !== null ? `${progress}%` : t(imageUrl ? "imageUpload.change" : "imageUpload.upload");

  function setUser(updated: User) {
    queryClient.setQueryData(getGetUserSelfQueryKey(), updated);
  }

  function handleUploadClick() {
    inputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Clear it so picking the same file again still fires onChange
    event.target.value = "";
    if (file) {
      setPendingFile(file);
    }
  }

  // Stable: the crop dialog reloads its image when this changes
  const handleCropCancel = useCallback(() => setPendingFile(null), []);

  function handleCropConfirm(cropped: File) {
    setPendingFile(null);
    void uploadImage(cropped);
  }

  function handleUpdateClick() {
    void openCurrentImage();
  }

  // Update: the uploaded image back into the crop dialog; Apply uploads it as a new file
  // ponytail: re-crops the saved (already cropped) image, so each Update can only zoom further
  // in; keep the original upload if users need to zoom back out
  async function openCurrentImage() {
    if (!imageUrl) {
      return;
    }
    setIsLoadingCurrent(true);
    try {
      const blob = await r2Adapter.download(imageUrl);
      setPendingFile(new File([blob], KIND, { type: blob.type }));
    } catch {
      toast.error(t("imageUpload.updateFailed"));
    } finally {
      setIsLoadingCurrent(false);
    }
  }

  function handleRemoveConfirm() {
    void removeImage();
  }

  async function uploadImage(file: File) {
    const uploaded = await upload(file);
    if (!uploaded) {
      return;
    }

    try {
      setUser(
        await completeUpload({
          pathParams: { kind: KIND },
          data: { objectKey: uploaded.objectKey },
        })
      );
    } catch (error) {
      handleErrorAction(error);
    }
  }

  async function removeImage() {
    try {
      setUser(await deleteImage({ pathParams: { kind: KIND } }));
    } catch (error) {
      handleErrorAction(error);
    }
  }

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex items-center gap-4">
        <Avatar className="size-16 shrink-0 rounded-full">
          {imageUrl && (
            <AvatarImage asChild src={imageUrl} className="object-cover">
              <Image
                src={imageUrl}
                alt=""
                fill
                sizes="64px"
                unoptimized={!OPTIMIZE_UPLOADED_IMAGES}
              />
            </AvatarImage>
          )}
          <AvatarFallback className="rounded-[inherit]">
            {isBusy ? <Spinner /> : <ImageIcon className="size-6 text-muted-foreground" />}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-wrap gap-2">
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={handleUploadClick}
          >
            {isUploading ? <Spinner /> : <UploadIcon />}
            {uploadLabel}
          </Button>
          {imageUrl && (
            <Button type="button" variant="outline" disabled={isBusy} onClick={handleUpdateClick}>
              {isLoadingCurrent ? <Spinner /> : <CropIcon />}
              {t("imageUpload.update")}
            </Button>
          )}
          {imageUrl && (
            <ConfirmRemoveDialog
              title={t("confirmRemove.image.title")}
              description={t("confirmRemove.image.description")}
              onConfirm={handleRemoveConfirm}
            >
              <Button
                type="button"
                variant="outline"
                className="text-destructive not-disabled:hover:text-destructive"
                disabled={isBusy}
              >
                <Trash2Icon />
                {t("imageUpload.remove")}
              </Button>
            </ConfirmRemoveDialog>
          )}
        </div>
      </div>
      <FieldDescription>{t("imageUpload.hint")}</FieldDescription>
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        tabIndex={-1}
        accept={uploadAccept(RULES)}
        onChange={handleFileChange}
      />
      {pendingFile && (
        <ImageCropDialog
          key={`${pendingFile.name}-${pendingFile.lastModified}`}
          file={pendingFile}
          aspect={1}
          round
          onCancel={handleCropCancel}
          onConfirm={handleCropConfirm}
        />
      )}
    </Field>
  );
}
