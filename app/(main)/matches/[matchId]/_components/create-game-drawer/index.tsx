"use client";

import { Drawer } from "@heroui/react";
import type { Match } from "@/lib/type";
import { GameForm } from "./game-form";

export type CreateGameDrawerProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  match: Match;
};

export function CreateGameDrawer({ isOpen, onOpenChange, match }: CreateGameDrawerProps) {
  return (
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Content placement="bottom">
        <Drawer.Dialog>
          <Drawer.Header>
            <Drawer.Heading>結果入力</Drawer.Heading>
          </Drawer.Header>
          <GameForm match={match} onOpenChange={onOpenChange} />
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
