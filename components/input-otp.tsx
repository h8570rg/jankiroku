"use client";

import { BaseControl, useControl } from "@conform-to/react/future";
import { InputOTP as HeroUiInputOTP } from "@heroui/react";
import { type ComponentProps, useRef } from "react";

export type InputOTPProps = Omit<
  ComponentProps<typeof HeroUiInputOTP>,
  "ref" | "name" | "defaultValue" | "value" | "onChange"
> & {
  name: string;
  defaultValue?: string;
};

/**
 * conform のフォームで使う InputOTP。書き方は HeroUI の InputOTP と同じ。
 *
 * HeroUI の InputOTP は入力の少し後にも input イベントを出す。name を付けると、自動送信の後に入力が
 * 変わったと conform が判断して送信結果を捨てるため、送信する値は BaseControl に持たせる。
 */
function InputOTPRoot({ name, defaultValue, ...props }: InputOTPProps) {
  const ref = useRef<HTMLInputElement>(null);
  const control = useControl({
    defaultValue,
    // エラー時に conform が BaseControl へ当てるフォーカスを、見えている入力欄に移す
    onFocus() {
      ref.current?.focus();
    },
  });

  return (
    <>
      <BaseControl name={name} ref={control.register} defaultValue={control.defaultValue ?? ""} />
      <HeroUiInputOTP {...props} ref={ref} value={control.value ?? ""} onChange={control.change} />
    </>
  );
}

export const InputOTP = Object.assign(InputOTPRoot, {
  Root: InputOTPRoot,
  Group: HeroUiInputOTP.Group,
  Slot: HeroUiInputOTP.Slot,
  Separator: HeroUiInputOTP.Separator,
});
