import {
  first,
  updateUser,
  permissions,
  groupBy,
  type User,
  type UserPreview,
} from "./generics";

function assertEq(actual: unknown, expected: unknown, label: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${label}: expected ${e}, got ${a}`);
  }
  console.log(`OK: ${label}`);
}

// 2a: first
assertEq(first([10, 20, 30]), 10, "first: number[] の先頭");
assertEq(first(["a", "b"]), "a", "first: string[] の先頭");
assertEq(first([]), undefined, "first: 空配列は undefined");
const n: number | undefined = first([1, 2, 3]);
// @ts-expect-error 戻り値は number | undefined なので string には代入できない
const s: string = first([1, 2, 3]);
void n;
void s;

// 2b: UserPreview
const preview: UserPreview = { id: 1, name: "Ken" };
assertEq(preview.name, "Ken", "UserPreview: name を持つ");
// @ts-expect-error email は UserPreview に含まれない
const badPreview: UserPreview = { id: 1, name: "Ken", email: "k@example.com" };
void badPreview;

// 2c: updateUser
const user: User = { id: 1, name: "Ken", email: "k@example.com", age: 30 };
const updated = updateUser(user, { age: 31 });
assertEq(updated.age, 31, "updateUser: age が上書きされる");
assertEq(updated.name, "Ken", "updateUser: 他の項目はそのまま");
assertEq(user.age, 30, "updateUser: 元のオブジェクトは変わらない");
// @ts-expect-error age は number なので string は渡せない
updateUser(user, { age: "31" });

// 2d: permissions / groupBy
assertEq(permissions.admin.includes("delete"), true, "permissions: admin は delete 可");
assertEq(permissions.editor.includes("delete"), false, "permissions: editor は delete 不可");
assertEq(permissions.viewer, ["read"], "permissions: viewer は read のみ");

const grouped = groupBy(
  [
    { name: "a", team: "x" },
    { name: "b", team: "y" },
    { name: "c", team: "x" },
  ],
  (item) => item.team,
);
assertEq(grouped["x"]?.map((i) => i.name), ["a", "c"], "groupBy: x チーム");
assertEq(grouped["y"]?.map((i) => i.name), ["b"], "groupBy: y チーム");

console.log("all checks passed");
