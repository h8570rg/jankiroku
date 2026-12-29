import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/lib/type";
import { getUser } from "./user";

export async function getFriends(): Promise<Player[]> {
  const supabase = await createClient();
  const user = await getUser();

  const friendsResponse = await supabase
    .from("friends")
    .select("*, profiles!public_friends_friend_id_fkey!inner(*)")
    .eq("profile_id", user.id);
  if (friendsResponse.error) throw friendsResponse.error;
  const friends = friendsResponse.data;

  return friends.map((friend) => ({
    id: friend.profiles.id,
    // Player.name は string。欠落行は表示用に空文字（登録済み想定では通常非 null）
    name: friend.profiles.name ?? "",
    displayId: friend.profiles.display_id,
    avatarPath: friend.profiles.avatar_path,
  }));
}

export async function addFriend({ profileId }: { profileId: string }): Promise<void> {
  const supabase = await createClient();
  const user = await getUser();

  // 自分と相手の両方の一覧に出るよう、双方向の行を作る。すでにある行はそのままにする
  const { error } = await supabase.from("friends").upsert(
    [
      { profile_id: user.id, friend_id: profileId },
      { profile_id: profileId, friend_id: user.id },
    ],
    { ignoreDuplicates: true },
  );
  if (error) throw error;
}

export async function deleteFriend({ profileId }: { profileId: string }): Promise<void> {
  const supabase = await createClient();
  const user = await getUser();

  const [userFriendResponse, friendUserResponse] = await Promise.all([
    supabase.from("friends").delete().eq("friend_id", profileId).eq("profile_id", user.id),
    supabase.from("friends").delete().eq("friend_id", user.id).eq("profile_id", profileId),
  ]);
  if (userFriendResponse.error) throw userFriendResponse.error;
  if (friendUserResponse.error) throw friendUserResponse.error;
}
