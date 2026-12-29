"use client";

import { Typography } from "@heroui/react";
import { User } from "@/components/user";
import type { Player } from "@/lib/type";
import { FriendMenu } from "../friend-menu";
import { useFriendsFilterQuery } from "../friends-filter";

export function FriendsList({ friends }: { friends: Player[] }) {
  const normalizedQuery = useFriendsFilterQuery().trim().toLowerCase();
  const filteredFriends = normalizedQuery
    ? friends.filter(
        (friend) =>
          friend.name.toLowerCase().includes(normalizedQuery) ||
          friend.displayId?.toLowerCase().includes(normalizedQuery),
      )
    : friends;

  return (
    <>
      {normalizedQuery && filteredFriends.length === 0 && (
        <Typography type="body-sm" color="muted" align="center" className="mt-10">
          見つかりませんでした
        </Typography>
      )}
      <ul className="space-y-1">
        {filteredFriends.map((friend) => (
          <li className="flex items-center justify-between py-1" key={friend.id}>
            <User name={friend.name} displayId={friend.displayId} avatarPath={friend.avatarPath} />
            <FriendMenu profileId={friend.id} />
          </li>
        ))}
      </ul>
    </>
  );
}
