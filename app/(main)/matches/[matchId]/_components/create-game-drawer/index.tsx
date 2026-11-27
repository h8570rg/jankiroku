"use client";

import { getFieldValue, useFormData } from "@conform-to/react/future";
import {
  ButtonGroup,
  cn,
  Drawer,
  FieldError,
  InputGroup,
  Label,
  ListBox,
  Select,
  Separator,
  TextField,
  Typography,
} from "@heroui/react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import type { Match } from "@/lib/type";
import { createSubmitHandler, useForm, withCallbacks } from "@/lib/utils/form";
import { createGame } from "./actions";
import { createCreateGameSchema } from "./schema";
import { TiedPlayersAlert } from "./tied-players-alert";

export type CreateGameDrawerProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  match: Match;
};

export function CreateGameDrawer({ isOpen, onOpenChange, match }: CreateGameDrawerProps) {
  const { rule } = match;
  const [lastResult, formAction, isPending] = useActionState(
    withCallbacks(createGame.bind(null, match.id), {
      onSuccess: () => handleOpenChange(false),
    }),
    null,
  );

  const { form, fields, intent } = useForm(
    createCreateGameSchema({
      playersCount: rule.playersCount,
      defaultPoints: rule.defaultPoints,
      playerIds: match.players.map(({ id }) => id),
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
  const playerNames = new Map(match.players.map(({ id, name }) => [id, name]));

  // 入力中の点数（未入力は undefined）
  const players = useFormData(
    form.id,
    (formData) =>
      playersFieldList.map((item) => {
        const value = getFieldValue(formData, item.getFieldset().points.name, {
          type: "string",
          optional: true,
        });
        return { points: value === undefined || value === "" ? undefined : Number(value) };
      }),
    { fallback: [] },
  );

  const filledPoints = players.flatMap(({ points }) => (points === undefined ? [] : [points]));
  const totalPoints = filledPoints.reduce((sum, points) => sum + points, 0);
  const totalPointsToBe = (rule.defaultPoints / 100) * rule.playersCount;
  const isAutoFillAvailable = filledPoints.length === rule.playersCount - 1;
  const hasTiedPlayers = new Set(filledPoints).size < filledPoints.length;

  function handleOpenChange(open: boolean) {
    onOpenChange(open);
    if (!open) {
      intent.reset();
    }
  }

  return (
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Drawer.Content placement="bottom">
        <Drawer.Dialog>
          <Drawer.Header>
            <Drawer.Heading>結果入力</Drawer.Heading>
          </Drawer.Header>
          <Drawer.Body className="space-y-3 p-1">
            {hasTiedPlayers && <TiedPlayersAlert />}
            <Form validationErrors={form.fieldErrors} className="space-y-3" {...form.props}>
              <div>
                <ul className="space-y-2">
                  {playersFieldList.map((player, index) => {
                    const playerFields = player.getFieldset();
                    const playerId = playerFields.id.defaultValue;
                    const playerPoints = players[index]?.points;
                    return (
                      <li key={player.key}>
                        <input type="hidden" name={playerFields.id.name} value={playerId} />
                        <TextField
                          variant="secondary"
                          type="number"
                          name={playerFields.points.name}
                          autoFocus={index === 0}
                        >
                          <div className="flex flex-row items-center gap-2">
                            <Label className="grow text-sm text-foreground">
                              {playerId && playerNames.get(playerId)}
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
                  <Typography type="body-xs" className="mt-1 whitespace-pre-wrap text-danger">
                    {fields.players.errors.join("\n")}
                  </Typography>
                )}
              </div>
              <Separator />
              <Select
                variant="secondary"
                name={fields.crackBoxPlayerId.name}
                defaultValue={fields.crackBoxPlayerId.defaultValue}
              >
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
            </Form>
          </Drawer.Body>
          <Drawer.Footer>
            <Button variant="ghost" slot="close">
              キャンセル
            </Button>
            <Button form={form.props.id} type="submit" variant="primary" isPending={isPending}>
              保存
            </Button>
          </Drawer.Footer>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
