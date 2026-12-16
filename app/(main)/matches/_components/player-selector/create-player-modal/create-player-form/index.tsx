"use client";

import { Description, FieldError, Input, Modal, TextField } from "@heroui/react";
import { useActionState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import { NAME_MAX_LENGTH } from "@/lib/config";
import type { Player } from "@/lib/type";
import { createSubmitHandler, useForm, withCallbacks } from "@/lib/utils/form";
import { createPlayer } from "./actions";
import { createPlayerSchema } from "./schema";

export function CreatePlayerForm({
  onPlayerCreate,
  onOpenChange,
}: {
  onPlayerCreate: (player: Player) => void;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const [lastResult, formAction, isPending] = useActionState(
    withCallbacks(createPlayer, {
      onSuccess(result) {
        if (result.player) {
          onPlayerCreate(result.player);
        }
        onOpenChange(false);
      },
    }),
    null,
  );
  const { form, fields } = useForm(createPlayerSchema, {
    lastResult,
    onSubmit: createSubmitHandler(formAction),
  });

  return (
    <Form className="contents" validationErrors={form.fieldErrors} {...form.props}>
      <Modal.Body className="px-1 py-4">
        <TextField
          variant="secondary"
          name={fields.name.name}
          maxLength={fields.name.maxLength}
          aria-label="プレイヤー名"
        >
          <Input placeholder="プレイヤー名を入力" />
          <Description>{`${NAME_MAX_LENGTH}文字以内で入力してください`}</Description>
          <FieldError />
        </TextField>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="ghost" slot="close">
          キャンセル
        </Button>
        <Button variant="primary" type="submit" isPending={isPending}>
          決定
        </Button>
      </Modal.Footer>
    </Form>
  );
}
