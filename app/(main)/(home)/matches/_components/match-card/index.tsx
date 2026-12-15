import { Card, cardVariants, Separator, Skeleton, Typography } from "@heroui/react";
import NextLink from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import type { Match } from "@/lib/type";
import { dayjs } from "@/lib/utils/date";

export function MatchCard({ match, userProfileId }: { match: Match; userProfileId: string }) {
  const { createdAt } = match;
  const player = match.players.find((p) => p.id === userProfileId);
  if (!player) return null;
  const today = dayjs();
  const targetDate = dayjs(createdAt);
  const isSameYear = today.isSame(targetDate, "year");
  const displayDate = isSameYear
    ? dayjs(createdAt).format("M/D")
    : dayjs(createdAt).format("YYYY/M/D");

  return (
    <NextLink href={`/matches/${match.id}`} className={cardVariants().base()}>
      <Card.Header>
        <div className="flex w-full items-center justify-between">
          <Typography>{displayDate}</Typography>
          <div className="flex -space-x-2 *:ring-2 *:ring-segment">
            {match.players.map((player) => (
              <UserAvatar
                key={player.id}
                avatarPath={player.avatarPath}
                name={player.name}
                size="sm"
              />
            ))}
          </div>
        </div>
      </Card.Header>
      <Separator />
      <Card.Content>
        <div className="flex items-center">
          <div className="flex shrink-0 grow flex-col items-center px-8">
            <div className="mb-2 text-xs text-muted">平均着順</div>
            <div className="text-lg">{player.averageRank ?? "なし"}</div>
          </div>
          <div className="flex basis-56 justify-center">
            <table className="[&_td]:text-center [&_th]:w-10 [&_th]:text-center">
              <thead className="text-xs text-muted">
                <tr>
                  <th>1位</th>
                  <th>2位</th>
                  <th>3位</th>
                  {match.rule.playersCount === 4 && <th>4位</th>}
                </tr>
              </thead>
              <tbody className="text-sm">
                <tr>
                  <td>{player.rankCounts[0]}</td>
                  <td>{player.rankCounts[1]}</td>
                  <td>{player.rankCounts[2]}</td>
                  {match.rule.playersCount === 4 && <td>{player.rankCounts[3]}</td>}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Card.Content>
    </NextLink>
  );
}

export function MatchCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border p-4">
      <div className="mb-3 flex items-center justify-between">
        <Skeleton className="h-4 w-16 rounded-lg" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
      <Skeleton className="h-16 w-full rounded-lg" />
    </div>
  );
}
