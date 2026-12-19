// 各テストの後に DOM を片付ける（テスト同士が状態を共有しないため）。
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup();
});
