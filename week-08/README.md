# Week 8: AWS実践（ECS Fargate / RDS / CloudFront）

Phase 2の最後。今回は**実際にデプロイはしない**。Fargateのタスクサイズ・料金計算と、構成の安全性チェックをTypeScriptの純粋関数で書く。Week 9以降の統合プロジェクトでCDKに落とすときの判断材料になる。

目安60分。`npm install` のあと `npm run check` で型チェック＋セルフチェックが走る。

## 8a. Fargateタスクサイズの検証（src/fargate.ts）

`isValidTaskSize(cpu, memoryMiB)` を実装する。cpuはCPUユニット（1024 = 1 vCPU）。

Fargateで選べる組み合わせ（代表値）:

| cpu | memoryMiB |
|---|---|
| 256 | 512 / 1024 / 2048 |
| 512 | 1024〜4096（1024刻み） |
| 1024 | 2048〜8192（1024刻み） |
| 2048 | 4096〜16384（1024刻み） |
| 4096 | 8192〜30720（1024刻み） |

表にないcpuは無効。刻みに合わないメモリも無効。

## 8b. 月額料金の見積もり（src/fargate.ts）

`estimateMonthlyCostUsd({ cpu, memoryMiB, desiredCount, hoursPerMonth })` を実装する。

- 単価（us-east-1概算、この課題では固定値として使う）: vCPU 1時間 $0.04048、メモリ1GB 1時間 $0.004445
- メモリはMiB→GB換算（1024MiB = 1GB）
- 戻り値はドル、小数第2位に丸める

例: cpu 512 / memory 1024MiB / 2タスク / 730時間 → 約 $36.04

## 8c. 構成チェック（src/architecture.ts）

`checkArchitecture(config)` が問題点の文字列配列を返す（問題なければ空配列）。判定ルール:

1. RDSがパブリックアクセス可能（`rds.publiclyAccessible`）→ 問題
2. 本番（`env: "prod"`）でRDSがシングルAZ（`rds.multiAz` がfalse）→ 問題。devでは許容
3. CloudFrontのオリジンがhttp（`cloudFront.originProtocol: "http"`）→ 問題
4. シークレットを環境変数に平文で置いている（`ecs.secretSource: "env-plaintext"`）→ 問題（Secrets Manager等を使うべき）
5. ECSタスクがパブリックサブネット配置で、かつALB経由でない（`ecs.subnet: "public"` かつ `ecs.behindAlb` がfalse）→ 問題

問題文の文言は自由。ただし「どのルールに引っかかったか」が分かるように書くこと（セルフチェックは件数だけを見る）。

## 8d. 設計メモ（architecture.md）

architecture.md の3問に短く答える。

## 課金事故防止メモ（デプロイするとき用）

今回はデプロイしないが、Week 9で実際に作るときのために:

- NAT Gatewayは通信ゼロでも約$32.85/月＋EIP。ALBは約$16/月。RDSは停止しても7日後に自動再起動する
- 始める前にBudgetsで月$10のアラート（$1/$5/$10）を設定する
- 終わったら削除順序を決めて消す（ECSサービス→ALB→NAT→RDS→EIP）
