"use client";

import { Avatar, fieldErrorVariants, toast } from "@heroui/react";
import { CameraIcon, EditIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { AVATAR_ALLOWED_TYPES, AVATAR_MAX_SIZE } from "@/lib/config";
import { uploadAvatar } from "@/lib/data/user.client";
import { getAvatarUrl } from "@/lib/utils/avatar";

type AvatarInputProps = {
  /** アップロードしたファイルのパスを送る hidden 項目の name */
  name: string;
  /** 今のアバターのバケット内のパス */
  defaultPath?: string;
  validationErrors?: string[];
  onUploadingChange?: (isUploading: boolean) => void;
};

/**
 * ファイル選択時に Supabase Storage へ直接アップロードし、
 * 得たバケット内のパスを hidden 項目としてフォームに含めるコンポーネント。
 *
 * Server Action の body は既定で 1MB までなので、画像はクライアントから Storage に送る。
 * アップロードのたびに新しいパスを使うため、保存するまで今のアバターは変わらない。
 */
export function AvatarInput({
  name,
  defaultPath,
  validationErrors,
  onUploadingChange,
}: AvatarInputProps) {
  const errorId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [uploadedPath, setUploadedPath] = useState<string | undefined>(undefined);
  const displayUrl = previewUrl ?? (defaultPath && getAvatarUrl(defaultPath));
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!AVATAR_ALLOWED_TYPES.includes(file.type as (typeof AVATAR_ALLOWED_TYPES)[number])) {
      toast.danger("jpg、png、webp形式の画像を選択してください");
      e.currentTarget.value = "";
      return;
    }
    if (file.size > AVATAR_MAX_SIZE) {
      toast.danger(`画像のサイズは${AVATAR_MAX_SIZE / 1024 / 1024}MB以内にしてください`);
      e.currentTarget.value = "";
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
    setIsUploading(true);
    onUploadingChange?.(true);
    try {
      setUploadedPath(await uploadAvatar(file));
    } catch {
      toast.danger("画像のアップロードに失敗しました");
      setPreviewUrl(undefined);
      setUploadedPath(undefined);
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        aria-label="プロフィール画像を変更"
        aria-describedby={validationErrors ? errorId : undefined}
        className="relative"
      >
        <Avatar className="size-20">
          {displayUrl ? (
            <Image
              src={displayUrl}
              alt="プロフィール画像"
              width={80}
              height={80}
              className="size-full object-cover"
            />
          ) : (
            <Avatar.Fallback>
              <CameraIcon className="size-6" />
            </Avatar.Fallback>
          )}
        </Avatar>
        {displayUrl && (
          <div className="absolute right-0 bottom-0 rounded-full bg-default p-1">
            <EditIcon className="size-4" />
          </div>
        )}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept={AVATAR_ALLOWED_TYPES.join(",")}
        className="sr-only"
        onChange={handleFileChange}
      />
      <input type="hidden" name={name} value={uploadedPath ?? defaultPath ?? ""} />
      {validationErrors && (
        <span className={fieldErrorVariants()} data-visible id={errorId}>
          {validationErrors.join("\n")}
        </span>
      )}
    </div>
  );
}
