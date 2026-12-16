"use client";

import { Modal } from "@heroui/react";
import type { Player } from "@/lib/type";
import { CreatePlayerForm } from "./create-player-form";

export function CreatePlayerModal({
  isOpen,
  onOpenChange,
  onPlayerCreate,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPlayerCreate: (player: Player) => void;
}) {
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Container placement="center" size="xs">
        <Modal.Dialog>
          <Modal.Header>
            <Modal.Heading>新規プレイヤー作成</Modal.Heading>
          </Modal.Header>
          <CreatePlayerForm onPlayerCreate={onPlayerCreate} onOpenChange={onOpenChange} />
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
