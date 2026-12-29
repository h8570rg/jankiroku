import { Button } from "@/components/button";
import { MatchCardSkeleton } from "./_components/match-card";

export default function MatchesLoading() {
  return (
    <div>
      <ul className="space-y-4" aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => `skeleton-${i}`).map((id) => (
          <li key={id}>
            <MatchCardSkeleton />
          </li>
        ))}
      </ul>
      <div className="sticky inset-x-0 bottom-0 z-10 bg-linear-to-t from-background p-4">
        <Button className="w-full" size="lg" variant="primary" isDisabled>
          ゲームを始める
        </Button>
      </div>
    </div>
  );
}
