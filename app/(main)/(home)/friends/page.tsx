import { Suspense } from "react";
import { UserSkeleton } from "@/components/user";
import { getFriends } from "@/lib/data/friend";
import { FriendsFilter } from "./_components/friends-filter";
import { FriendsList } from "./_components/friends-list";

export default function FriendsPage() {
  return (
    <FriendsFilter>
      <Suspense fallback={<FriendsListSkeleton />}>
        <FriendsListSection />
      </Suspense>
    </FriendsFilter>
  );
}

async function FriendsListSection() {
  const friends = await getFriends();
  return <FriendsList friends={friends} />;
}

function FriendsListSkeleton() {
  return (
    <ul className="space-y-1" aria-busy="true">
      {Array.from({ length: 3 }, (_, i) => `skeleton-${i}`).map((id) => (
        <li className="flex items-center justify-between py-1" key={id}>
          <UserSkeleton />
        </li>
      ))}
    </ul>
  );
}
