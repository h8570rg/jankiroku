"use client";

import { Drawer } from "@heroui/react";
import { useActionState } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import type { Player, UserProfile } from "@/lib/type";
import { createSubmitHandler, useForm } from "@/lib/utils/form";
import { PlayerSelector } from "../../player-selector";
import type { RuleOutput } from "../rule-form/schema";
import { createMatch } from "./actions";
import { createPlayerStepSchema } from "./schema";
import { searchPlayers } from "./search-players";

export function PlayerForm({
  ruleData,
  userProfile,
  friends,
  onBack,
}: {
  ruleData: RuleOutput;
  userProfile: UserProfile;
  friends: Player[];
  onBack: () => void;
}) {
  const [lastResult, formAction, isPending] = useActionState(
    createMatch.bind(null, ruleData),
    null,
  );
  const { form, fields } = useForm(createPlayerStepSchema(ruleData.playersCount), {
    lastResult,
    onSubmit: createSubmitHandler(formAction),
  });

  return (
    <Form className="contents" {...form.props}>
      <Drawer.Body>
        <PlayerSelector
          name={fields.playerIds.name}
          validationErrors={fields.playerIds.errors}
          defaultPlayers={[userProfile]}
          friends={friends}
          searchAction={searchPlayers}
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
  );
}
