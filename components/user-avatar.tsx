import { Avatar, type AvatarProps } from "@heroui/react";
import { UserRound } from "lucide-react";
import { getAvatarUrl } from "@/lib/utils/avatar";

export function UserAvatar({
  avatarPath,
  name,
  ...avatarProps
}: {
  avatarPath: string | null;
  name: string | null;
} & AvatarProps) {
  return (
    <Avatar {...avatarProps}>
      {avatarPath ? (
        <Avatar.Image src={getAvatarUrl(avatarPath)} alt={name ?? "匿名ユーザー"} />
      ) : (
        <Avatar.Fallback>
          <UserRound />
        </Avatar.Fallback>
      )}
    </Avatar>
  );
}
