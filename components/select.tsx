"use client";

import { BaseControl, useControl } from "@conform-to/react/future";
import { Select as HeroUiSelect } from "@heroui/react";
import { type ComponentProps, useRef } from "react";

export type SelectProps = Omit<
  ComponentProps<typeof HeroUiSelect>,
  "ref" | "name" | "defaultValue" | "value" | "onChange" | "selectionMode"
> & {
  name: string;
  defaultValue?: string;
};

/**
 * conform のフォームで使う Select。書き方は HeroUI の Select と同じ。
 *
 * HeroUI の Select は選択しても input イベントを出さず、conform が再検証できない。
 * そのため送信する値は BaseControl に持たせ、選択のたびに control.change で伝える。
 */
function SelectRoot({ name, defaultValue, ...props }: SelectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const control = useControl({
    defaultValue,
    // エラー時に conform が BaseControl へ当てるフォーカスを、見えているボタンに移す
    onFocus() {
      ref.current?.querySelector("button")?.focus();
    },
  });

  return (
    <>
      <BaseControl name={name} ref={control.register} defaultValue={control.defaultValue ?? ""} />
      <HeroUiSelect
        {...props}
        ref={ref}
        value={control.value ?? ""}
        // フォームのリセット時に、最初に描画した値ではなく今の defaultValue へ戻すために渡す
        defaultValue={control.defaultValue ?? ""}
        onChange={(key) => control.change(key?.toString() ?? "")}
      />
    </>
  );
}

export const Select = Object.assign(SelectRoot, {
  Root: SelectRoot,
  Trigger: HeroUiSelect.Trigger,
  Value: HeroUiSelect.Value,
  Indicator: HeroUiSelect.Indicator,
  ClearButton: HeroUiSelect.ClearButton,
  Popover: HeroUiSelect.Popover,
});
