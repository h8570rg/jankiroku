"use client";

import { SearchField } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import { UserPlus } from "lucide-react";
import NextLink from "next/link";
import { createContext, use, useState } from "react";

const FriendsFilterContext = createContext("");

/** 検索欄に入力中の文字。`FriendsFilter` の中で使う */
export function useFriendsFilterQuery() {
  return use(FriendsFilterContext);
}

/**
 * フレンド一覧の検索欄と追加ボタン。
 * 一覧のデータを待たずに使えるよう、一覧とは分けて、入力中の文字だけを `children` に渡す。
 */
export function FriendsFilter({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState("");

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <SearchField
          aria-label="ユーザーIDもしくは名前で検索"
          className="min-w-0 flex-1"
          name="friends-filter"
          variant="secondary"
          value={query}
          onChange={setQuery}
        >
          <SearchField.Group className="w-full">
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="ユーザーIDもしくは名前で検索" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        <NextLink
          className={buttonVariants({ isIconOnly: true, variant: "ghost" })}
          href="/friends/add"
          aria-label="フレンド追加"
        >
          <UserPlus />
        </NextLink>
      </div>
      <FriendsFilterContext value={query}>{children}</FriendsFilterContext>
    </div>
  );
}
