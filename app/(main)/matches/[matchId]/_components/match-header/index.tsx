"use client";

import { Typography, useOverlayState } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import { ChevronLeft, FileText, UserPlus } from "lucide-react";
import NextLink from "next/link";
import { Button } from "@/components/button";
import type { Match, Player } from "@/lib/type";
import { formatMatchDate } from "@/lib/utils/date";
import { PlayersDrawer } from "../players-drawer";
import { RuleModal } from "../rule-modal";

export function MatchHeader({
  match,
  friends,
  matchId,
}: {
  match: Match;
  friends: Player[];
  matchId: string;
}) {
  const ruleModal = useOverlayState();
  const playersModal = useOverlayState();

  return (
    <>
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <NextLink
            className={buttonVariants({ isIconOnly: true, variant: "ghost" })}
            href="/matches"
            aria-label="戻る"
          >
            <ChevronLeft />
          </NextLink>
          <Typography type="h1" className="text-lg">
            {formatMatchDate(match.createdAt)}
            <span className="sr-only">の成績表</span>
          </Typography>
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            isIconOnly
            variant="ghost"
            aria-label="ルールを確認"
            onClick={ruleModal.open}
            className={buttonVariants({
              isIconOnly: true,
              variant: "ghost",
            })}
          >
            <FileText />
          </Button>

          <Button
            isIconOnly
            variant="ghost"
            aria-label="プレイヤーを追加"
            onClick={playersModal.open}
            className={buttonVariants({
              isIconOnly: true,
              variant: "ghost",
            })}
          >
            <UserPlus />
          </Button>
        </div>
      </div>

      <RuleModal isOpen={ruleModal.isOpen} onOpenChange={ruleModal.setOpen} rule={match.rule} />
      <PlayersDrawer
        isOpen={playersModal.isOpen}
        onOpenChange={playersModal.setOpen}
        matchId={matchId}
        friends={friends}
        players={match.players}
      />
    </>
  );
}
