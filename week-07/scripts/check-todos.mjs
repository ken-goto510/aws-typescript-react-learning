// todo / skip が残っていたら未完成として落とす。
import { readdirSync, readFileSync } from "node:fs";

let remaining = 0;
for (const file of readdirSync("tests")) {
  const text = readFileSync(`tests/${file}`, "utf8");
  const hits = text.match(/\b(?:it|test|describe)\.(?:todo|skip)\b/g) ?? [];
  if (hits.length > 0) {
    console.log(`NG tests/${file}: todo/skip が ${hits.length} 件残っている`);
    remaining += hits.length;
  }
}
if (remaining > 0) process.exit(1);
console.log("OK todo/skip は残っていない");
