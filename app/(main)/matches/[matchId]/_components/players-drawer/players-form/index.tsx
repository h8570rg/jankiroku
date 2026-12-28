"use client";

import { Drawer } from "@heroui/react";
import { useActionState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import type { Player } from "@/lib/type";
import { createSubmitHandler, useForm, withCallbacks } from "@/lib/utils/form";
import { PlayerSelector } from "../../../../_components/player-selector";
import { searchPlayers, updateMatchPlayers } from "./actions";
import { updatePlayersSchema } from "./schema";

export function PlayersForm({
  matchId,
  friends,
  players,
  onOpenChange,
}: {
  matchId: string;
  friends: Player[];
  players: Player[];
  onOpenChange: (isOpen: boolean) => void;
}) {
  const existingPlayerIds = players.map((p) => p.id);

  const [lastResult, formAction, isPending] = useActionState(
    withCallbacks(updateMatchPlayers.bind(null, matchId, existingPlayerIds), {
      onSuccess() {
        onOpenChange(false);
      },
    }),
    null,
  );
  const { form, fields } = useForm(updatePlayersSchema, {
    lastResult,
    onSubmit: createSubmitHandler(formAction),
  });

  return (
    <Form className="contents" {...form.props}>
      <Drawer.Body>
        <PlayerSelector
          name={fields.playerIds.name}
          validationErrors={fields.playerIds.errors}
          defaultPlayers={players}
          friends={friends}
          searchAction={searchPlayers}
        />
      </Drawer.Body>
      <Drawer.Footer>
        <Button variant="primary" type="submit" isPending={isPending}>
          決定
        </Button>
      </Drawer.Footer>
    </Form>
  );
}
