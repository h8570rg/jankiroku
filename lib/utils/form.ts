import { configureForms, type SubmissionResult } from "@conform-to/react/future";
import { getConstraints } from "@conform-to/zod/v4/future";
import { startTransition } from "react";

/**
 * アプリ共通の Conform 設定。
 * - 最初の検証は送信時に行い、一度エラーになった項目は入力のたびに検証し直す
 * - schema から maxLength などの制約（`fields.x.maxLength`）を読み取れるようにする
 */
export const { useForm } = configureForms({
  getConstraints,
  shouldValidate: "onSubmit",
  shouldRevalidate: "onInput",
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

    if (reference) {
      callbacks?.onEnd?.(reference);
    }
    if (!result.error) {
      callbacks?.onSuccess?.(result);
    }
    if (result.error) {
      callbacks?.onError?.(result);
    }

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
