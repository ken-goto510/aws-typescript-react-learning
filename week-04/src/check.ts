import {
  buildS3ReadOnlyPolicy,
  evaluatePolicy,
  type PolicyStatement,
} from "./iamPolicy";
import { classifySubnet, isPrivateIp, type Route } from "./vpc";

function assertEq(actual: unknown, expected: unknown, label: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${label}: expected ${e}, got ${a}`);
  }
  console.log(`OK: ${label}`);
}

// 4a: 読み取り専用ポリシー
const policy = buildS3ReadOnlyPolicy("my-bucket");
assertEq(policy.Version, "2012-10-17", "Version は 2012-10-17");
assertEq(
  evaluatePolicy(policy.Statement, "s3:ListBucket", "arn:aws:s3:::my-bucket"),
  "Allow",
  "ListBucket はバケット自体に許可",
);
assertEq(
  evaluatePolicy(
    policy.Statement,
    "s3:GetObject",
    "arn:aws:s3:::my-bucket/photo.png",
  ),
  "Allow",
  "GetObject はオブジェクトに許可",
);
assertEq(
  evaluatePolicy(policy.Statement, "s3:GetObject", "arn:aws:s3:::my-bucket"),
  "Deny",
  "GetObject をバケット自体には許可しない",
);
assertEq(
  evaluatePolicy(
    policy.Statement,
    "s3:PutObject",
    "arn:aws:s3:::my-bucket/photo.png",
  ),
  "Deny",
  "書き込みは暗黙の Deny",
);
assertEq(
  evaluatePolicy(
    policy.Statement,
    "s3:GetObject",
    "arn:aws:s3:::other-bucket/photo.png",
  ),
  "Deny",
  "他バケットは暗黙の Deny",
);
const hasWildcardAction = policy.Statement.some((s) =>
  s.Action.some((a) => a.includes("*")),
);
assertEq(hasWildcardAction, false, "ワイルドカード Action を使っていない");

// 4a: 明示的 Deny が Allow に勝つ
const withDeny: PolicyStatement[] = [
  ...policy.Statement,
  {
    Effect: "Deny",
    Action: ["s3:GetObject"],
    Resource: ["arn:aws:s3:::my-bucket/secret/*"],
  },
];
assertEq(
  evaluatePolicy(
    withDeny,
    "s3:GetObject",
    "arn:aws:s3:::my-bucket/secret/key.txt",
  ),
  "Deny",
  "明示的 Deny が Allow より優先",
);
assertEq(
  evaluatePolicy(
    withDeny,
    "s3:GetObject",
    "arn:aws:s3:::my-bucket/public.txt",
  ),
  "Allow",
  "Deny の範囲外は Allow のまま",
);

// 4b: サブネット種別
const localOnly: Route[] = [{ destinationCidr: "10.0.0.0/16", target: "local" }];
assertEq(classifySubnet(localOnly), "isolated", "デフォルトルート無しは isolated");
assertEq(
  classifySubnet([
    ...localOnly,
    { destinationCidr: "0.0.0.0/0", target: "igw" },
  ]),
  "public",
  "0.0.0.0/0 → igw は public",
);
assertEq(
  classifySubnet([
    ...localOnly,
    { destinationCidr: "0.0.0.0/0", target: "nat" },
  ]),
  "private",
  "0.0.0.0/0 → nat は private",
);

// 4b: プライベート IP（RFC1918）
assertEq(isPrivateIp("10.0.1.5"), true, "10.0.0.0/8 はプライベート");
assertEq(isPrivateIp("172.16.0.1"), true, "172.16 はプライベート");
assertEq(isPrivateIp("172.31.255.255"), true, "172.31 はプライベート");
assertEq(isPrivateIp("172.32.0.1"), false, "172.32 はプライベートではない");
assertEq(isPrivateIp("192.168.1.1"), true, "192.168.0.0/16 はプライベート");
assertEq(isPrivateIp("8.8.8.8"), false, "8.8.8.8 はパブリック");

console.log("all checks passed");
