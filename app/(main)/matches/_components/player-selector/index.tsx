"use client";

import { BaseControl, useControl } from "@conform-to/react/future";
import {
  Avatar,
  CloseButton,
  Description,
  EmptyState,
  Fieldset,
  fieldErrorVariants,
  Label,
  ListBox,
  ScrollShadow,
  SearchField,
  Typography,
  useOverlayState,
} from "@heroui/react";
import { Check, PlusIcon } from "lucide-react";
import { useId, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { UserAvatar } from "@/components/user-avatar";
import type { Player } from "@/lib/type";
import { CreatePlayerModal } from "./create-player-modal";

function PlayerListBoxItem({ player, isSelected }: { player: Player; isSelected: boolean }) {
  return (
    <ListBox.Item id={player.id} textValue={player.name}>
      <UserAvatar avatarPath={player.avatarPath} name={player.name} size="sm" />
      <div className="flex flex-col">
        <div className="flex items-center gap-1">
          <Label>{player.name}</Label>
        </div>
        {player.displayId && <Description>@{player.displayId}</Description>}
      </div>
      <ListBox.ItemIndicator>{isSelected && <Check />}</ListBox.ItemIndicator>
    </ListBox.Item>
  );
}

/**
 * プレイヤーを選ぶ入力欄。選んだ順に id の配列として送信する。
 */
export function PlayerSelector({
  name,
  validationErrors,
  defaultPlayers,
  friends,
  searchAction,
}: {
  name: string;
  validationErrors?: string[];
  /** 最初から選択されているプレイヤー。選択から外せない */
  defaultPlayers: Player[];
  friends: Player[];
  searchAction: (text: string) => Promise<Player[]>;
}) {
  const errorId = useId();
  const fixedPlayerIds = defaultPlayers.map(({ id }) => id);
  // 誰を選んでいるかは control だけが持つ。フォームがリセットされたとき、表示も一緒に戻すため
  const control = useControl({ defaultValue: fixedPlayerIds });
  // control は id しか持てないので、表示に使う名前や画像を控えておく
  const [addedPlayers, setAddedPlayers] = useState<Player[]>([]);
  const knownPlayers = [...defaultPlayers, ...addedPlayers];
  const selectedPlayers = (control.options ?? []).flatMap(
    (id) => knownPlayers.find((player) => player.id === id) ?? [],
  );
  const createPlayerModal = useOverlayState({ defaultOpen: false });
  const [searchedPlayers, setSearchedPlayers] = useState<Player[] | null>(null);

  const handleSearch = useDebouncedCallback((text: string) => {
    if (!text) {
      setSearchedPlayers(null);
      return;
    }
    searchAction(text)
      .then(setSearchedPlayers)
      .catch((e) => {
        throw e;
      });
  }, 300);

  function insertSelectedPlayer(player: Player) {
    setAddedPlayers((prev) => [...prev, player]);
    control.change([...selectedPlayers, player].map(({ id }) => id));
  }

  function removeSelectedPlayer(playerId: string) {
    if (fixedPlayerIds.includes(playerId)) {
      alert("すでに参加中のプレイヤーは削除できません");
      return;
    }
    control.change(selectedPlayers.filter((p) => p.id !== playerId).map(({ id }) => id));
  }

  function handleListBoxAction(key: string | number, source: Player[] | null) {
    if (key === "new") {
      createPlayerModal.open();
      return;
    }
    if (selectedPlayers.some((p) => p.id === key)) {
      removeSelectedPlayer(String(key));
      return;
    }
    const player = source?.find((p) => p.id === key);
    if (player) {
      insertSelectedPlayer(player);
    }
  }

  return (
    <>
      <Fieldset className="min-w-0 gap-0" aria-describedby={validationErrors ? errorId : undefined}>
        {/* type="select" だと、外して選び直したプレイヤーが元の位置に戻り、選んだ順で送信されない */}
        <BaseControl
          type="fieldset"
          name={name}
          ref={control.register}
          defaultValue={control.defaultValue}
        />
        {selectedPlayers.length > 0 && (
          <div className="flex items-center gap-3">
            <Typography type="body-xs" color="muted" className="mb-2 shrink-0 pl-1">
              選択中
            </Typography>
            <ScrollShadow orientation="horizontal" className="grow">
              <div className="flex gap-2 pt-2">
                {selectedPlayers.map((player) => (
                  <div
                    key={player.id}
                    className="flex w-12 shrink-0 flex-col items-center gap-0.5 transition-opacity starting:opacity-0"
                  >
                    <div className="relative w-fit">
                      <UserAvatar avatarPath={player.avatarPath} name={player.name} size="md" />
                      {!fixedPlayerIds.includes(player.id) && (
                        <CloseButton
                          className="absolute -top-1 -right-1 size-4 rounded-full ring ring-segment *:size-3"
                          onPress={() => removeSelectedPlayer(player.id)}
                        />
                      )}
                    </div>
                    <Typography
                      type="body-xs"
                      align="center"
                      className="line-clamp-2 w-full break-all text-foreground"
                    >
                      {player.name}
                    </Typography>
                  </div>
                ))}
              </div>
            </ScrollShadow>
          </div>
        )}
        {validationErrors && (
          <span className={fieldErrorVariants({ className: "mt-2" })} data-visible id={errorId}>
            {validationErrors.join("\n")}
          </span>
        )}
        <SearchField
          variant="secondary"
          className="mx-1 mt-4 mb-1"
          onChange={handleSearch}
          aria-label="検索"
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="IDもしくは名前で検索" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        {searchedPlayers === null && (
          <ListBox
            aria-label="フレンド選択"
            onAction={(key) => handleListBoxAction(key, friends)}
            className="px-0"
          >
            <ListBox.Item
              id="new"
              className="flex w-full items-center"
              aria-label="新規プレイヤー作成"
            >
              <Avatar size="sm" variant="soft" color="accent">
                <Avatar.Fallback>
                  <PlusIcon />
                </Avatar.Fallback>
              </Avatar>
              <Label>新規プレイヤー作成</Label>
            </ListBox.Item>
            {friends.map((friend) => (
              <PlayerListBoxItem
                key={friend.id}
                player={friend}
                isSelected={selectedPlayers.some((p) => p.id === friend.id)}
              />
            ))}
          </ListBox>
        )}
        {searchedPlayers !== null && (
          <>
            {searchedPlayers.length === 0 && (
              <EmptyState className="mt-10 text-center">ユーザーが見つかりませんでした</EmptyState>
            )}
            {searchedPlayers.length > 0 && (
              <ListBox
                aria-label="検索結果"
                onAction={(key) => handleListBoxAction(key, searchedPlayers)}
                className="px-0"
              >
                {searchedPlayers.map((item) => (
                  <PlayerListBoxItem
                    key={item.id}
                    player={item}
                    isSelected={selectedPlayers.some((p) => p.id === item.id)}
                  />
                ))}
              </ListBox>
            )}
          </>
        )}
      </Fieldset>
      <CreatePlayerModal
        isOpen={createPlayerModal.isOpen}
        onOpenChange={createPlayerModal.setOpen}
        onPlayerCreate={insertSelectedPlayer}
      />
    </>
  );
}
