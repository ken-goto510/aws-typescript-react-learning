// 8a. Fargateタスクサイズの検証
// cpu: CPUユニット（1024 = 1 vCPU）、memoryMiB: メモリ（MiB）
// 組み合わせ表はREADME参照。
export function isValidTaskSize(cpu: number, memoryMiB: number): boolean {
  // TODO: 実装する
  void cpu;
  void memoryMiB;
  return false;
}

// 8b. 月額料金の見積もり（USD、小数第2位に丸める）
// 単価: vCPU 1時間 $0.04048 / メモリ1GB 1時間 $0.004445
export type CostInput = {
  cpu: number;
  memoryMiB: number;
  desiredCount: number;
  hoursPerMonth: number;
};

export function estimateMonthlyCostUsd(input: CostInput): number {
  // TODO: 実装する
  void input;
  return 0;
}
