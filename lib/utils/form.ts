import { configureForms, type SubmissionResult } from "@conform-to/react/future";
import { getConstraints } from "@conform-to/zod/v4/future";
import type { RadioGroup, TextField } from "@heroui/react";
import { type ComponentProps, startTransition } from "react";
import type { InputOTPProps } from "@/components/input-otp";
import type { SelectProps } from "@/components/select";

export const { useForm } = configureForms({
  getConstraints,
  shouldRevalidate: "onInput",
  /**
   * HeroUI の各コンポーネントに渡す props。エラー文は中に置いた <FieldError /> が表示する。
   *
   * 検証は conform が行い、validate ではその結果を返すだけ。
   * 配列のまま返すと FieldError が半角スペースでつなぐため、改行でつないで返す。
   * isInvalid を一緒に渡すとそちらが優先され、エラー文が出なくなる。
   */
  extendFieldMetadata(metadata) {
    return {
      get textFieldProps() {
        return {
          name: metadata.name,
          defaultValue: metadata.defaultValue,
          validate: () => metadata.errors?.join("\n"),
        } satisfies Partial<ComponentProps<typeof TextField>>;
      },
      get selectProps() {
        return {
          name: metadata.name,
          defaultValue: metadata.defaultValue,
          validate: () => metadata.errors?.join("\n"),
        } satisfies Partial<SelectProps>;
      },
      // InputOTP は validate を受け取らない。エラー文は画面側で fieldErrorVariants の <span id={errorId}> を使って出す。
      get inputOtpProps() {
        return {
          name: metadata.name,
          defaultValue: metadata.defaultValue,
          isInvalid: !!metadata.errors,
          "aria-describedby": metadata.errors ? metadata.errorId : undefined,
        } satisfies Partial<InputOTPProps>;
      },
      // HeroUI の RadioGroup は選択しても input イベントを出さず、選んだ時点では再検証されない。
      // 最初から選択済みでエラーにならない使い方を前提に、エラー表示は扱わない。
      get radioGroupProps() {
        return {
          name: metadata.name,
          defaultValue: metadata.defaultValue,
        } satisfies Partial<ComponentProps<typeof RadioGroup>>;
      },
    };
  },
});

type Callbacks<T, R = unknown> = {
  onStart?: () => R;
  onEnd?: (reference: R) => void;
  onSuccess?: (result: T) => void;
  onError?: (result: T) => void;
};

export const withCallbacks = <Args extends unknown[], T extends SubmissionResult, R = unknown>(
  fn: (...args: Args) => Promise<T>,
  callbacks?: Callbacks<T, R>,
): ((...args: Args) => Promise<T>) => {
  return async (...args: Args) => {
    const promise = fn(...args);
    const reference = callbacks?.onStart?.();
    const result = await promise;

    // await の後の更新は transition から外れ、refresh() のデータより先に画面へ出てしまう。
    // 包み直して、ドロワーを閉じるなどの更新を最新のデータと同時に反映する。
    startTransition(() => {
      if (reference) {
        callbacks?.onEnd?.(reference);
      }
      if (!result.error) {
        callbacks?.onSuccess?.(result);
      }
      if (result.error) {
        callbacks?.onError?.(result);
      }
    });

    return result;
  };
};

/**
 * useForm の onSubmit に渡す共通ハンドラー。
 * クライアント側の検証を通った送信だけが届くので、そのまま Server Action に渡す。
 */
export const createSubmitHandler = (formAction: (formData: FormData) => void) => {
  return (event: React.FormEvent<HTMLFormElement>, { formData }: { formData: FormData }): void => {
    event.preventDefault();
    startTransition(() => {
      formAction(formData);
    });
  };
};
