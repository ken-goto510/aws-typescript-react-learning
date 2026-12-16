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

  const error:SignupFormErrors = {};
  if(values.name.trim() == ""){
    error.name = "名前を入力してください"
  }
  if(values.email === "" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)){
    error.email = "メールアドレスの形式が不正です"
  }
  if(values.password.length < 8){
    error.password = "パスワードの長さが足りません"
  }
  if(values.confirmPassword != values.password){
    error.confirmPassword = "パスワードが正しくありません"
  }
  if (values.age !== "") {
    const n = Number(values.age);
    if (!Number.isInteger(n) || n < 0 || n > 150) {
      error.age = "年齢が不正です";
    }
  }
  return error;
}
