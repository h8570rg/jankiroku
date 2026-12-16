"use client";

import { Drawer } from "@heroui/react";
import type { Player } from "@/lib/type";
import { PlayersForm } from "./players-form";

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
  return (
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Content>
        <Drawer.Dialog>
          <Drawer.Header>
            <Drawer.Heading>プレイヤー選択</Drawer.Heading>
          </Drawer.Header>
          <PlayersForm
            matchId={matchId}
            friends={friends}
            players={players}
            onOpenChange={onOpenChange}
          />
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
