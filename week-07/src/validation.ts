// Week 6 の完成版。Week 7 ではこれをテストで守る（変更しない）。

export type SignupFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  age: string; // 任意項目。未入力は ""
};

export type SignupFormErrors = Partial<
  Record<keyof SignupFormValues, string>
>;

export function validateSignupForm(
  values: SignupFormValues,
): SignupFormErrors {
  const errors: SignupFormErrors = {};

  if (values.name.trim() === "") {
    errors.name = "名前を入力してください";
  }

  const email = values.email.trim();
  const at = email.indexOf("@");
  if (at <= 0 || !email.slice(at).includes(".")) {
    errors.email = "メールアドレスの形式が正しくありません";
  }

  if (values.password.length < 8) {
    errors.password = "パスワードは8文字以上にしてください";
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "パスワードが一致しません";
  }

  if (values.age.trim() !== "") {
    const age = Number(values.age);
    if (!Number.isInteger(age) || age < 0 || age > 150) {
      errors.age = "年齢は0〜150の整数で入力してください";
    }
  } else if (values.age !== "") {
    // 空白のみは未入力ではない（Number(" ") === 0 の罠を避ける）
    errors.age = "年齢は0〜150の整数で入力してください";
  }

  return errors;
}
