import { formatValue } from "./formatValue";

function assertEq(actual: string, expected: string, label: string) {
  if (actual !== expected) {
    throw new Error(
      `${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
  console.log(`OK: ${label}`);
}

assertEq(formatValue("hello"), "hello", "文字列はそのまま");
assertEq(formatValue(42), "42", "数値は文字列化");
assertEq(formatValue(0), "0", "0 は falsy だが '0' になる");
assertEq(formatValue(""), "", "空文字はそのまま");
assertEq(formatValue(undefined), "", "undefined は空文字");
console.log("all checks passed");
