// 8c. 構成チェック。問題点の文字列配列を返す（問題なければ空配列）。
// 判定ルール5つはREADME参照。
export type ArchitectureConfig = {
  env: "dev" | "prod";
  ecs: {
    subnet: "public" | "private";
    behindAlb: boolean;
    secretSource: "env-plaintext" | "secrets-manager" | "ssm-parameter-store";
  };
  rds: {
    publiclyAccessible: boolean;
    multiAz: boolean;
  };
  cloudFront: {
    originProtocol: "http" | "https";
  };
};

export function checkArchitecture(config: ArchitectureConfig): string[] {
  // TODO: 実装する
  void config;
  return [];
}
