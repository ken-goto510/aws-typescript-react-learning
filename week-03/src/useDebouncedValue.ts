import { useEffect, useState } from "react";

// 3c: value が delayMs の間変わらなかったら、その値を確定値として返す。
// useEffect のクリーンアップで前のタイマーを必ず捨てること。
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  // TODO:
  // 1. useState で確定値を保持する（初期値は value）
  // 2. useEffect で setTimeout(() => 確定値を value に更新, delayMs) を張る
  // 3. クリーンアップで clearTimeout する
  // 依存配列は [value, delayMs]
  void delayMs;
  const [debounced,setDebounced] = useState(value);
  useEffect(() => {
    // TODO: タイマーを張って、クリーンアップを返す
    const id = setTimeout(() => setDebounced(value),delayMs)
    return () => clearTimeout(id)
  }, [value, delayMs]);
  return debounced;
}
