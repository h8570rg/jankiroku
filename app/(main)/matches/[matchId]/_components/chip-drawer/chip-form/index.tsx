"use client";

import { getFieldValue, useFormData } from "@conform-to/react/future";
import {
  Drawer,
  FieldError,
  fieldErrorVariants,
  Fieldset,
  InputGroup,
  Label,
  TextField,
} from "@heroui/react";
import { useActionState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import type { Match } from "@/lib/type";
import { createSubmitHandler, useForm, withCallbacks } from "@/lib/utils/form";
import { addChip } from "./actions";
import { addChipSchema } from "./schema";

export function ChipForm({
  match,
  onOpenChange,
}: {
  match: Match;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const { players } = match;

  const [lastResult, formAction, isPending] = useActionState(
    withCallbacks(addChip.bind(null, match.id), {
      onSuccess() {
        onOpenChange(false);
      },
    }),
    null,
  );
  const { form, fields, intent } = useForm(addChipSchema, {
    lastResult,
    onSubmit: createSubmitHandler(formAction),
    defaultValue: {
      playerChip: players.map((p) => ({
        playerId: p.id,
        chipCount: p.chipCount,
      })),
    },
  });

  const playerChips =
    useFormData(form.id, (formData) =>
      getFieldValue(formData, fields.playerChip.name, {
        type: "object",
        array: true,
      }),
    ) ?? [];

  // 入力中の枚数（未入力は undefined）
  const chipCounts = playerChips.map(({ chipCount }) =>
    chipCount ? Number(chipCount) : undefined,
  );
  const filledChipCounts = chipCounts.filter((v) => v !== undefined);
  const totalChipCount = filledChipCounts.reduce((sum, v) => sum + v, 0);
  const isAutoFillAvailable = filledChipCounts.length === players.length - 1;

  const playerChipListFields = fields.playerChip.getFieldList();

  return (
    <Form className="contents" {...form.props}>
      <Drawer.Body className="space-y-3 p-1">
        <Fieldset
          className="min-w-0 gap-1"
          aria-describedby={fields.playerChip.errors ? fields.playerChip.errorId : undefined}
        >
          <ul className="space-y-2">
            {playerChipListFields.map((item, index) => {
              const fieldset = item.getFieldset();
              return (
                <li key={item.key}>
                  <input type="hidden" name={fieldset.playerId.name} value={players[index].id} />
                  <TextField
                    variant="secondary"
                    type="number"
                    {...fieldset.chipCount.textFieldProps}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <Label className="grow text-sm text-foreground">{players[index].name}</Label>
                      <InputGroup className="min-w-0 shrink-0 basis-32">
                        {isAutoFillAvailable && chipCounts[index] === undefined && (
                          <InputGroup.Prefix>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="h-6 w-max min-w-0 shrink-0 gap-1 px-2 text-[10px]"
                              type="button"
                              onPress={() => {
                                intent.update({
                                  name: fields.playerChip.name,
                                  index,
                                  value: {
                                    playerId: players[index].id,
                                    chipCount: -1 * totalChipCount,
                                  },
                                });
                              }}
                            >
                              残り入力
                            </Button>
                          </InputGroup.Prefix>
                        )}
                        <InputGroup.Input className="min-w-1 text-right" />
                        <InputGroup.Suffix>枚</InputGroup.Suffix>
                      </InputGroup>
                    </div>
                    <FieldError />
                  </TextField>
                </li>
              );
            })}
          </ul>
          {fields.playerChip.errors && (
            <span className={fieldErrorVariants()} data-visible id={fields.playerChip.errorId}>
              {fields.playerChip.errors.join("\n")}
            </span>
          )}
        </Fieldset>
      </Drawer.Body>
      <Drawer.Footer>
        <Button variant="ghost" slot="close">
          キャンセル
        </Button>
        <Button form={form.props.id} type="submit" variant="primary" isPending={isPending}>
          保存
        </Button>
      </Drawer.Footer>
    </Form>
  );
}
