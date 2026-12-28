"use client";

import { getFieldValue, useFormData } from "@conform-to/react/future";
import {
  ButtonGroup,
  cn,
  Drawer,
  FieldError,
  fieldErrorVariants,
  Fieldset,
  InputGroup,
  Label,
  ListBox,
  Separator,
  TextField,
} from "@heroui/react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import { Select } from "@/components/select";
import type { Match } from "@/lib/type";
import { createSubmitHandler, useForm, withCallbacks } from "@/lib/utils/form";
import { createGame } from "./actions";
import { createCreateGameSchema } from "./schema";
import { TiedPlayersAlert } from "./tied-players-alert";

export function GameForm({
  match,
  onOpenChange,
}: {
  match: Match;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const { rule } = match;
  const [lastResult, formAction, isPending] = useActionState(
    withCallbacks(createGame.bind(null, match.id, rule), {
      onSuccess() {
        onOpenChange(false);
      },
    }),
    null,
  );

  const { form, fields, intent } = useForm(
    createCreateGameSchema({
      playersCount: rule.playersCount,
      defaultPoints: rule.defaultPoints,
    }),
    {
      lastResult,
      onSubmit: createSubmitHandler(formAction),
      defaultValue: {
        players: match.players.map((player) => ({ id: player.id })),
      },
    },
  );

  const playersFieldList = fields.players.getFieldList();

  const players =
    useFormData(form.id, (formData) =>
      getFieldValue(formData, fields.players.name, {
        type: "object",
        array: true,
      }),
    ) ?? [];

  // 入力中の点数（未入力は undefined）
  const pointsList = players.map(({ points }) => (points ? Number(points) : undefined));
  const filledPoints = pointsList.filter((points) => points !== undefined);
  const totalPoints = filledPoints.reduce((sum, points) => sum + points, 0);
  const totalPointsToBe = (rule.defaultPoints / 100) * rule.playersCount;
  const isAutoFillAvailable = filledPoints.length === rule.playersCount - 1;
  const hasTiedPlayers = new Set(filledPoints).size < filledPoints.length;

  return (
    <Form className="contents" {...form.props}>
      <Drawer.Body className="space-y-3 p-1">
        {hasTiedPlayers && <TiedPlayersAlert />}
        <Fieldset
          className="min-w-0 gap-1"
          aria-describedby={fields.players.errors ? fields.players.errorId : undefined}
        >
          <ul className="space-y-2">
            {playersFieldList.map((player, index) => {
              const playerFields = player.getFieldset();
              const playerId = playerFields.id.defaultValue;
              const playerPoints = pointsList[index];
              return (
                <li key={player.key}>
                  <input type="hidden" name={playerFields.id.name} value={playerId} />
                  <TextField
                    variant="secondary"
                    type="number"
                    {...playerFields.points.textFieldProps}
                    autoFocus={index === 0}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <Label className="grow text-sm text-foreground">
                        {match.players.find(({ id }) => id === playerId)?.name}
                      </Label>
                      <InputGroup className="min-w-0 shrink-0 basis-32">
                        {isAutoFillAvailable && playerPoints === undefined && (
                          <InputGroup.Prefix>
                            <Button
                              size="sm"
                              className="h-6 w-max min-w-0 shrink-0 gap-1 px-2 text-[10px]"
                              type="button"
                              variant="secondary"
                              onPress={() => {
                                const remainder = totalPointsToBe - totalPoints;
                                intent.update({
                                  name: fields.players.name,
                                  index,
                                  value: { id: playerId, points: remainder },
                                });
                              }}
                            >
                              残り入力
                            </Button>
                          </InputGroup.Prefix>
                        )}
                        <InputGroup.Input className="min-w-1 text-right" />
                        <InputGroup.Suffix className="pl-1">
                          <span
                            className={cn("mt-0.5 mr-1 text-xs", {
                              "text-foreground": playerPoints !== undefined,
                            })}
                          >
                            00
                          </span>
                          点
                        </InputGroup.Suffix>
                      </InputGroup>
                      {hasTiedPlayers && (
                        <ButtonGroup orientation="vertical" size="sm" variant="secondary">
                          <Button
                            className="h-1/2"
                            isIconOnly
                            aria-label="上へ移動"
                            isDisabled={index === 0}
                            onPress={() => {
                              intent.reorder({
                                name: fields.players.name,
                                from: index,
                                to: index - 1,
                              });
                            }}
                          >
                            <ChevronUp />
                          </Button>
                          <Button
                            size="sm"
                            className="h-1/2"
                            isIconOnly
                            aria-label="下へ移動"
                            isDisabled={index === playersFieldList.length - 1}
                            onPress={() => {
                              intent.reorder({
                                name: fields.players.name,
                                from: index,
                                to: index + 1,
                              });
                            }}
                          >
                            <ButtonGroup.Separator />
                            <ChevronDown />
                          </Button>
                        </ButtonGroup>
                      )}
                    </div>
                    <FieldError />
                  </TextField>
                </li>
              );
            })}
          </ul>
          {fields.players.errors && (
            <span className={fieldErrorVariants()} data-visible id={fields.players.errorId}>
              {fields.players.errors.join("\n")}
            </span>
          )}
        </Fieldset>
        <Separator />
        <Select variant="secondary" {...fields.crackBoxPlayerId.selectProps}>
          <div className="flex flex-row items-center gap-2">
            <Label className="grow">飛ばした人</Label>
            <Select.Trigger className="shrink-0 basis-50">
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
          </div>
          <Select.Popover>
            <ListBox>
              {[
                { key: "", label: "なし" },
                ...match.players.map((player) => ({
                  key: player.id,
                  label: player.name,
                })),
              ].map((item) => (
                <ListBox.Item key={item.key} id={item.key} textValue={item.label}>
                  {item.label}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
          <FieldError />
        </Select>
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
