import { Avatar, type AvatarProps } from "@heroui/react";
import { UserRound } from "lucide-react";
import Image from "next/image";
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
        <Image
          src={getAvatarUrl(avatarPath)}
          alt={name ?? "匿名ユーザー"}
          width={40}
          height={40}
          className="size-full object-cover"
        />
      ) : (
        <Avatar.Fallback>
          <UserRound />
        </Avatar.Fallback>
      )}
    </Avatar>
  );
}
