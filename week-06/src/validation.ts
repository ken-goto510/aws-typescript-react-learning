// 6a: フォームの入力値とバリデーション。
// 入力値は全部 string で入ってくる（age も数字の文字列）。

export type SignupFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  age: string; // 任意項目。未入力は ""
};

// 項目名 -> エラーメッセージ。エラーがない項目はキー自体がない。
export type SignupFormErrors = Partial<
  Record<keyof SignupFormValues, string>
>;

// TODO: 検証して、エラーがあれば項目ごとにメッセージを入れて返す。
// エラーがなければ空オブジェクト {} を返す。例外は投げない。
// - name: 前後の空白を除いて空ならエラー
// - email: 空、または "@" を含まない / "@" の後に "." がない形はエラー
// - password: 8文字未満はエラー
// - confirmPassword: password と一致しなければエラー
// - age: 空文字は OK。入っていれば 0〜150 の整数でなければエラー
//   （"20.5" や "abc" はエラー。Number.isInteger が使える）
export function validateSignupForm(
  values: SignupFormValues,
): SignupFormErrors {
  void values;
  return {};
}
