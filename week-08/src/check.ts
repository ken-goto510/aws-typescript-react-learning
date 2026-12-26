import { isValidTaskSize, estimateMonthlyCostUsd } from "./fargate";
import { checkArchitecture, type ArchitectureConfig } from "./architecture";

let passed = 0;
function assertEq(actual: unknown, expected: unknown, label: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    console.error(`NG: ${label} expected=${e} actual=${a}`);
    throw new Error(label);
  }
  passed++;
}

// 8a
assertEq(isValidTaskSize(256, 512), true, "256/512 ok");
assertEq(isValidTaskSize(256, 2048), true, "256/2048 ok");
assertEq(isValidTaskSize(256, 4096), false, "256/4096 ng");
assertEq(isValidTaskSize(512, 1024), true, "512/1024 ok");
assertEq(isValidTaskSize(512, 1536), false, "512/1536 刻み外 ng");
assertEq(isValidTaskSize(1024, 8192), true, "1024/8192 ok");
assertEq(isValidTaskSize(1024, 1024), false, "1024/1024 下限未満 ng");
assertEq(isValidTaskSize(4096, 30720), true, "4096/30720 ok");
assertEq(isValidTaskSize(4096, 31744), false, "4096/31744 上限超え ng");
assertEq(isValidTaskSize(768, 2048), false, "表にないcpu ng");

// 8b
assertEq(
  estimateMonthlyCostUsd({ cpu: 512, memoryMiB: 1024, desiredCount: 2, hoursPerMonth: 730 }),
  36.04,
  "cost 512/1024 x2 730h",
);
assertEq(
  estimateMonthlyCostUsd({ cpu: 1024, memoryMiB: 2048, desiredCount: 1, hoursPerMonth: 730 }),
  36.04,
  "cost 1024/2048 x1 730h",
);
assertEq(
  estimateMonthlyCostUsd({ cpu: 256, memoryMiB: 512, desiredCount: 1, hoursPerMonth: 100 }),
  1.23,
  "cost 256/512 x1 100h",
);

// 8c
const goodProd: ArchitectureConfig = {
  env: "prod",
  ecs: { subnet: "private", behindAlb: true, secretSource: "secrets-manager" },
  rds: { publiclyAccessible: false, multiAz: true },
  cloudFront: { originProtocol: "https" },
};
assertEq(checkArchitecture(goodProd).length, 0, "good prod = 0件");

assertEq(
  checkArchitecture({ ...goodProd, rds: { publiclyAccessible: true, multiAz: true } }).length,
  1,
  "RDS public = 1件",
);
assertEq(
  checkArchitecture({ ...goodProd, rds: { publiclyAccessible: false, multiAz: false } }).length,
  1,
  "prod single-AZ = 1件",
);
assertEq(
  checkArchitecture({
    ...goodProd,
    env: "dev",
    rds: { publiclyAccessible: false, multiAz: false },
  }).length,
  0,
  "dev single-AZ = 許容",
);
assertEq(
  checkArchitecture({ ...goodProd, cloudFront: { originProtocol: "http" } }).length,
  1,
  "origin http = 1件",
);
assertEq(
  checkArchitecture({
    ...goodProd,
    ecs: { subnet: "private", behindAlb: true, secretSource: "env-plaintext" },
  }).length,
  1,
  "平文シークレット = 1件",
);
assertEq(
  checkArchitecture({
    ...goodProd,
    ecs: { subnet: "public", behindAlb: false, secretSource: "secrets-manager" },
  }).length,
  1,
  "public+ALBなし = 1件",
);
assertEq(
  checkArchitecture({
    ...goodProd,
    ecs: { subnet: "public", behindAlb: true, secretSource: "secrets-manager" },
  }).length,
  0,
  "public+ALBあり = 許容",
);

console.log(`OK: ${passed} checks passed`);
