import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/lib/type";
import { toAvatarUrl } from "./avatar";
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
    avatarUrl: toAvatarUrl(supabase, friend.profiles.avatar_path),
  }));
}

export async function addFriend({ profileId }: { profileId: string }): Promise<void> {
  const supabase = await createClient();
  const user = await getUser();

  const friendExist1Response = await supabase
    .from("friends")
    .select("*")
    .eq("profile_id", user.id)
    .eq("friend_id", profileId)
    .maybeSingle();
  if (friendExist1Response.error) throw friendExist1Response.error;
  const friendExist1 = !!friendExist1Response.data;

  const friendExist2Response = await supabase
    .from("friends")
    .select("*")
    .eq("profile_id", profileId)
    .eq("friend_id", user.id)
    .maybeSingle();
  if (friendExist2Response.error) throw friendExist2Response.error;
  const friendExist2 = !!friendExist2Response.data;

  const createFriend1 = async () => {
    return await supabase.from("friends").insert({
      profile_id: user.id,
      friend_id: profileId,
    });
  };
  const rollbackFriend1 = async () => {
    return await supabase
      .from("friends")
      .delete()
      .eq("profile_id", user.id)
      .eq("friend_id", profileId);
  };

  const createFriend2 = async () => {
    return supabase.from("friends").insert({
      profile_id: profileId,
      friend_id: user.id,
    });
  };

  if (friendExist1 && friendExist2) {
    return;
  }

  if (!friendExist1 && !friendExist2) {
    const { error: error1 } = await createFriend1();
    if (error1) throw error1;
    const { error: error2 } = await createFriend2();
    if (error2) {
      const { error } = await rollbackFriend1();
      if (error) throw error;
      throw error2;
    }
    return;
  }

  if (!friendExist1) {
    const { error } = await createFriend1();
    if (error) throw error;
  }

  if (!friendExist2) {
    const { error } = await createFriend2();
    if (error) throw error;
  }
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
