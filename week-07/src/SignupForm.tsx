// テスト対象のフォーム。Week 6 の検証・変換を使う最小構成。

import { useState } from "react";
import { validateSignupForm } from "./validation";
import type { SignupFormValues } from "./validation";
import { toPayload } from "./payload";
import type { SignupPayload } from "./payload";

type Props = {
  onSubmit: (payload: SignupPayload) => Promise<void>;
};

const initial: SignupFormValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  age: "",
};

export function SignupForm({ onSubmit }: Props) {
  const [values, setValues] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const errors = validateSignupForm(values);
  const visibleErrors = submitted ? errors : {};

  const set = (field: keyof SignupFormValues) => (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0 || sending) return;
    setSending(true);
    try {
      await onSubmit(toPayload(values));
      setDone(true);
    } finally {
      setSending(false);
    }
  }

  if (done) return <p>登録が完了しました</p>;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label>
        名前
        <input value={values.name} onChange={set("name")} />
      </label>
      {visibleErrors.name && <p>{visibleErrors.name}</p>}

      <label>
        メールアドレス
        <input value={values.email} onChange={set("email")} />
      </label>
      {visibleErrors.email && <p>{visibleErrors.email}</p>}

      <label>
        パスワード
        <input
          type="password"
          value={values.password}
          onChange={set("password")}
        />
      </label>
      {visibleErrors.password && <p>{visibleErrors.password}</p>}

      <label>
        パスワード（確認）
        <input
          type="password"
          value={values.confirmPassword}
          onChange={set("confirmPassword")}
        />
      </label>
      {visibleErrors.confirmPassword && (
        <p>{visibleErrors.confirmPassword}</p>
      )}

      <label>
        年齢
        <input value={values.age} onChange={set("age")} />
      </label>
      {visibleErrors.age && <p>{visibleErrors.age}</p>}

      <button type="submit" disabled={sending}>
        {sending ? "送信中…" : "登録する"}
      </button>
    </form>
  );
}
