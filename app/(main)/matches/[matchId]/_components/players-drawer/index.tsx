"use client";

import { Drawer, useOverlayState } from "@heroui/react";
import { useActionState, useState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import type { Player } from "@/lib/type";
import { createSubmitHandler, useForm, withCallbacks } from "@/lib/utils/form";
import { PlayerSelector } from "../../../_components/player-selector";
import { CreatePlayerModal } from "../../../_components/player-selector/create-player-modal";
import { searchPlayers, updateMatchPlayers } from "./actions";
import { updatePlayersSchema } from "./schema";

export type PlayersDrawerProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  matchId: string;
  friends: Player[];
  players: Player[];
};

export function PlayersDrawer({
  isOpen,
  onOpenChange,
  matchId,
  friends,
  players,
}: PlayersDrawerProps) {
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>(players);
  const playerCreateModal = useOverlayState({ defaultOpen: false });

  const existingPlayerIds = players.map((p) => p.id);

  const [lastResult, formAction, isPending] = useActionState(
    withCallbacks(updateMatchPlayers.bind(null, matchId), {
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
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Content>
        <Drawer.Dialog>
          <Drawer.Header>
            <Drawer.Heading>プレイヤー選択</Drawer.Heading>
          </Drawer.Header>
          <Form className="contents" {...form.props}>
            <Drawer.Body>
              {selectedPlayers.map((p) => (
                <input key={p.id} type="hidden" name={fields.playerIds.name} value={p.id} />
              ))}
              <PlayerSelector
                friends={friends}
                selectedPlayers={selectedPlayers}
                onSelectedPlayersChange={setSelectedPlayers}
                disabledPlayerIds={existingPlayerIds}
                onNewPlayerRequest={playerCreateModal.open}
                searchAction={searchPlayers}
                error={fields.playerIds.errors ?? form.errors}
              />
            </Drawer.Body>
            <Drawer.Footer>
              <Button variant="primary" type="submit" isPending={isPending}>
                決定
              </Button>
            </Drawer.Footer>
          </Form>
        </Drawer.Dialog>
      </Drawer.Content>
      <CreatePlayerModal
        isOpen={playerCreateModal.isOpen}
        onOpenChange={playerCreateModal.setOpen}
        onPlayerCreate={(player: Player) => {
          setSelectedPlayers((prev) => [...prev, player]);
        }}
      />
    </Drawer.Backdrop>
  );
}
