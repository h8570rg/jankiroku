"use client";

import {
  cn,
  Description,
  ErrorMessage,
  FieldError,
  Input,
  Label,
  TextField,
  toast,
} from "@heroui/react";
import { useActionState, useState } from "react";
import { AvatarInput } from "@/components/avatar-input";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import { NAME_MAX_LENGTH } from "@/lib/config";
import type { UserProfile } from "@/lib/type";
import { createSubmitHandler, useForm, withCallbacks } from "@/lib/utils/form";
import { updateProfile } from "./actions";
import { profileUpdateSchema } from "./schema";

export function ProfileForm({
  className,
  userProfile,
}: {
  className?: string;
  userProfile: UserProfile;
}) {
  // avatarUrl は .bind() で Server Action に渡す。クライアントから届く値なので、サーバー側で検証している
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(
    userProfile.avatarUrl ?? undefined,
  );
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);

  const [lastResult, formAction, isPending] = useActionState(
    withCallbacks(updateProfile.bind(null, avatarUrl), {
      onSuccess() {
        toast.success("プロフィールを更新しました");
      },
    }),
    null,
  );

  const { form, fields } = useForm(profileUpdateSchema, {
    lastResult,
    defaultValue: { name: userProfile.name },
    onSubmit: createSubmitHandler(formAction),
  });

  return (
    <Form
      className={cn(className, "space-y-4")}
      validationErrors={form.fieldErrors}
      {...form.props}
    >
      <div className="flex justify-center">
        <AvatarInput
          defaultValue={userProfile.avatarUrl ?? undefined}
          onUpload={setAvatarUrl}
          onUploadingChange={setIsAvatarUploading}
        />
      </div>
      <div className="space-y-4">
        <TextField name="displayId" isReadOnly isDisabled>
          <Label>ユーザーID</Label>
          <Input value={userProfile.displayId} />
          <Description>ユーザーIDは変更できません</Description>
        </TextField>
        <TextField
          name={fields.name.name}
          defaultValue={fields.name.defaultValue}
          autoComplete="name"
        >
          <Label>名前</Label>
          <Input />
          <Description>{`${NAME_MAX_LENGTH}文字以内で入力してください`}</Description>
          <FieldError />
        </TextField>
      </div>
      {form.errors && <ErrorMessage>{form.errors}</ErrorMessage>}
      <div className="flex justify-end">
        <Button
          variant="primary"
          type="submit"
          isPending={isPending}
          isDisabled={isAvatarUploading}
        >
          保存
        </Button>
      </div>
    </Form>
  );
}
