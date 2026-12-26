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
  const problem:string[] = []
  if(config.rds.publiclyAccessible){
    problem.push("RDSがパブリックアクセス可能")
  }
  if(config.env == "prod" && config.rds.multiAz == false){
    problem.push("本番でRDSがシングルAZ")
  }
  if(config.cloudFront.originProtocol == "http"){
    problem.push("CloudFrontのオリジンがhttp")
  }
  if(config.ecs.secretSource == "env-plaintext"){
    problem.push("シークレットを環境変数に平文で置いている")
  }
  if(config.ecs.subnet == "public" && config.ecs.behindAlb == false){
    problem.push("ECSタスクがパブリックサブネット配置でALB経由でない")
  }
  return problem;
}
