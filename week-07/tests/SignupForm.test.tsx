// 7b: コンポーネントテスト。ユーザーの操作と見え方で書く。
// セレクタは getByLabelText / getByRole を優先。非同期は findBy* で待つ。

import { describe, it } from "vitest";
import { expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignupForm } from "../src/SignupForm";

describe("SignupForm", () => {
  // ラベルで各入力欄が引ける
  it("ラベルで各入力欄が引ける", () => {
    render(<SignupForm onSubmit={vi.fn()} />);
    const labels = ["名前", "メールアドレス", "パスワード", "パスワード（確認）", "年齢"];
    labels.forEach((label) => screen.getByLabelText(label));
  });
  
  // 空のまま送信すると項目別エラーが見え、onSubmit は呼ばれない
  it("空のまま送信", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupForm onSubmit={onSubmit}/>);
    await user.click(screen.getByRole("button"))
    screen.getByText("名前を入力してください");
    screen.getByText("メールアドレスの形式が正しくありません");
    screen.getByText("パスワードは8文字以上にしてください");
    expect(onSubmit).not.toHaveBeenCalled();
  })
  // 正しく入力して送信すると変換済みペイロードで onSubmit が呼ばれ、成功メッセージが出る
  it("正しく入力して送信", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupForm onSubmit={onSubmit}/>);
    await user.type(screen.getByLabelText("名前"), " Ken Goto ")
    await user.type(screen.getByLabelText("メールアドレス"), " Ken@Gmail.COM ")
    await user.type(screen.getByLabelText("パスワード"), "KenGoto1234")
    await user.type(screen.getByLabelText("パスワード（確認）"), "KenGoto1234")
    await user.type(screen.getByLabelText("年齢"), "26")
    await user.click(screen.getByRole("button"))
    await screen.findByText("登録が完了しました")
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Ken Goto",
      email: "ken@gmail.com",
      password: "KenGoto1234",
      age: 26
    })
  })
  // 送信中はボタンが disabled になる
  it("送信中を疑似", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((r) => {resolve = r;}));
    render(<SignupForm onSubmit={onSubmit}/>);
    await user.type(screen.getByLabelText("名前"), " Ken Goto ")
    await user.type(screen.getByLabelText("メールアドレス"), " Ken@Gmail.COM ")
    await user.type(screen.getByLabelText("パスワード"), "KenGoto1234")
    await user.type(screen.getByLabelText("パスワード（確認）"), "KenGoto1234")
    await user.type(screen.getByLabelText("年齢"), "26")
    await user.click(screen.getByRole("button"))
    const button = screen.getByRole("button") as HTMLButtonElement
    expect(button.disabled).toBe(true);

    // 後片付け：送信を完了させ、完了表示まで待つ
    resolve();
    await screen.findByText("登録が完了しました");
  })
});
