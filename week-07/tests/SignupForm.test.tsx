// 7b: コンポーネントテスト。ユーザーの操作と見え方で書く。
// セレクタは getByLabelText / getByRole を優先。非同期は findBy* で待つ。

import { describe, it } from "vitest";
// import { expect, vi } from "vitest";
// import { render, screen } from "@testing-library/react";
// import userEvent from "@testing-library/user-event";
// import { SignupForm } from "../src/SignupForm";

describe("SignupForm", () => {
  it.todo("ラベルで各入力欄が引ける");
  it.todo("空のまま送信すると項目別エラーが見え、onSubmit は呼ばれない");
  it.todo("正しく入力して送信すると変換済みペイロードで onSubmit が呼ばれ、成功メッセージが出る");
  it.todo("送信中はボタンが disabled になる");
});
