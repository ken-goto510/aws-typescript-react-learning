// 6b: フォームの状態管理フック。
// 持つ state は values / touched / submitState の3つだけ。
// errors と visibleErrors は導出する（state にしない）。

import { useState } from "react";
import { validateSignupForm } from "./validation";
import type { SignupFormErrors, SignupFormValues } from "./validation";
import { toPayload } from "./payload";
import type { SignupPayload } from "./payload";

export type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success" }
  | { status: "error"; message: string };

export type Touched = Partial<Record<keyof SignupFormValues, boolean>>;

const initialValues: SignupFormValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  age: "",
};

// TODO:
// - values / touched / submitState を useState で持つ
// - errors = validateSignupForm(values) を毎回導出する
// - visibleErrors は touched な項目のエラーだけに絞る
// - handleChange: ジェネリクスで項目名と値の型を結びつけ、
//   values をイミュータブルに更新する（Week 2 の updateUser と同じ形）
// - handleBlur(field): touched[field] を true にする
// - handleSubmit(onSubmit):
//   - submitting 中なら何もしない（二重送信防止）
//   - 全項目を touched にし、エラーがあれば送信せず終了
//   - エラーがなければ submitting にして onSubmit(toPayload(values)) を await
//   - 成功したら success、例外を捕まえたら error（message は
//     例外が Error ならその message、そうでなければ固定文言）
export function useSignupForm() {
  const [values,setValues] = useState<SignupFormValues>(initialValues);
  const [touched,setTouched] = useState<Touched>({});
  const [submitState,setSubmitState] = useState<SubmitState>({ status: "idle" });

  void validateSignupForm;
  void toPayload;

  const errors: SignupFormErrors = validateSignupForm(values);
  const visibleErrors: SignupFormErrors = {};
  for(const key of Object.keys(errors) as (keyof SignupFormValues)[]){
    if(touched[key]){
      visibleErrors[key] = errors[key]
    }
  }

  function handleChange<K extends keyof SignupFormValues>(
    field: K,
    value: SignupFormValues[K],
  ): void {
    setValues({...values, [field]:value});
  }

  function handleBlur(field: keyof SignupFormValues): void {
    setTouched({...touched,[field]:true})
  }

  async function handleSubmit(
    onSubmit: (payload: SignupPayload) => Promise<void>,
  ): Promise<void> {
    void onSubmit;
    if (submitState.status === "submitting") return;
    const allTouched:Touched = {}
    for(const key of Object.keys(values) as (keyof Touched)[]){
      allTouched[key] = true
    }
    setTouched(allTouched);
    if(Object.keys(errors).length > 0){
      return;
    }
    setSubmitState({ status: "submitting" })
    try{
      await onSubmit(toPayload(values))
      setSubmitState({status: "success"})
    }catch(e){
      setSubmitState({ status: "error", message: e instanceof Error ? e.message : "送信に失敗しました"});
    }
  }

  return {
    values,
    touched,
    submitState,
    errors,
    visibleErrors,
    handleChange,
    handleBlur,
    handleSubmit,
  };
}
