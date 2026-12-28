"use client";

import { cn, Skeleton } from "@heroui/react";
import dynamic from "next/dynamic";
import type { Match } from "@/lib/type";

/**
 * recharts が大きいので、成績表を先に表示し、グラフは後から読み込む。
 * 読み込み中も同じ高さの枠を出し、画面がずれないようにする。
 */
const Chart = dynamic(() => import("./chart").then((mod) => mod.Chart), {
  ssr: false,
  loading: () => <Skeleton className="h-full rounded-3xl" />,
});

export function DataChart({ match, className }: { match: Match; className?: string }) {
  return (
    <div className={cn("h-75", className)}>
      <Chart match={match} />
    </div>
  );
}
