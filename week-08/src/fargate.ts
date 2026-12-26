// 8a. Fargateタスクサイズの検証
// cpu: CPUユニット（1024 = 1 vCPU）、memoryMiB: メモリ（MiB）
// 組み合わせ表はREADME参照。
export function isValidTaskSize(cpu: number, memoryMiB: number): boolean {
  // TODO: 実装する
  const judge = (startNumber: number, maxNumber: number, memoryMiBSize: number) => {
    for (let m = startNumber; m <= maxNumber; m += 1024) {
      if (memoryMiBSize === m) {
        return true;
      }
    }
    return false;
  }
  switch(cpu){
    case 256:
      if(memoryMiB == 512 || memoryMiB == 1024 || memoryMiB == 2048){
        return true;
      }
      return false;
    case 512:
      return judge(1024, 4096, memoryMiB);
    case 1024:
      return judge(2048, 8192, memoryMiB);
    case 2048:
      return judge(4096, 16384, memoryMiB);
    case 4096:
      return judge(8192, 30720, memoryMiB);
  }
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
  const vCpu:number = input.cpu / 1024
  const GigaByte:number = input.memoryMiB / 1024
  const cost:number = input.desiredCount * (GigaByte * 0.004445 + vCpu * 0.04048)  * input.hoursPerMonth
  return Math.round(cost * 100) / 100;
}
