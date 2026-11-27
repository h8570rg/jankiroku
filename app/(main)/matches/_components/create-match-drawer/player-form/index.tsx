"use client";

import { Drawer, useOverlayState } from "@heroui/react";
import { useActionState, useState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import type { Player, UserProfile } from "@/lib/type";
import { createSubmitHandler, useForm } from "@/lib/utils/form";
import { PlayerSelector } from "../../player-selector";
import { CreatePlayerModal } from "../../player-selector/create-player-modal";
import type { RulePayload } from "../rule-form/schema";
import { createMatch } from "./actions";
import { createPlayerStepSchema } from "./schema";
import { searchPlayers } from "./search-players";

export function PlayerForm({
  rulePayload,
  playersCount,
  userProfile,
  friends,
  onBack,
}: {
  rulePayload: RulePayload;
  playersCount: number;
  userProfile: UserProfile;
  friends: Player[];
  onBack: () => void;
}) {
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([userProfile]);
  const playerCreateModal = useOverlayState({ defaultOpen: false });

  const [lastResult, formAction, isPending] = useActionState(
    createMatch.bind(null, rulePayload),
    null,
  );
  const { form, fields } = useForm(createPlayerStepSchema(playersCount), {
    lastResult,
    onSubmit: createSubmitHandler(formAction),
  });

  return (
    <>
      <Form className="contents" {...form.props}>
        <Drawer.Body>
          {selectedPlayers.map((p) => (
            <input key={p.id} type="hidden" name={fields.playerIds.name} value={p.id} />
          ))}
          <PlayerSelector
            friends={friends}
            selectedPlayers={selectedPlayers}
            onSelectedPlayersChange={setSelectedPlayers}
            disabledPlayerIds={[userProfile.id]}
            onNewPlayerRequest={playerCreateModal.open}
            searchAction={searchPlayers}
            error={fields.playerIds.errors ?? form.errors}
          />
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="ghost" onPress={onBack}>
            戻る
          </Button>
          <Button variant="primary" type="submit" isPending={isPending}>
            ゲーム開始
          </Button>
        </Drawer.Footer>
      </Form>
      <CreatePlayerModal
        isOpen={playerCreateModal.isOpen}
        onOpenChange={playerCreateModal.setOpen}
        onPlayerCreate={(player: Player) => {
          setSelectedPlayers([...selectedPlayers, player]);
        }}
      />
    </>
  );
}
