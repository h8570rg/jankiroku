import { Form as HeroUiForm, type FormProps as HeroUiFormProps } from "@heroui/react";

/**
 * validationErrors はサーバーエラー用で、値を変えて欄を離れるとまだ不正でも表示が消える。
 * エラーは useForm の fields.x.textFieldProps などで各項目に渡す。
 */
export type FormProps = Omit<HeroUiFormProps, "validationBehavior" | "validationErrors">;

export function Form({ children, action: _formAction, ...props }: FormProps) {
  return (
    <HeroUiForm validationBehavior="aria" {...props}>
      {children}
    </HeroUiForm>
  );
}
