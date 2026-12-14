// 4a. IAM: 最小権限ポリシーと評価ルール
//
// IAM ポリシーは「Effect / Action / Resource」の文（Statement）の集まり。
// 評価ルール: 明示的 Deny > Allow > 暗黙の Deny（デフォルト）。

export type Effect = "Allow" | "Deny";

export interface PolicyStatement {
  Effect: Effect;
  Action: string[];
  Resource: string[];
}

export interface PolicyDocument {
  Version: "2012-10-17";
  Statement: PolicyStatement[];
}

/**
 * 指定バケットの読み取り専用ポリシーを返す。
 *
 * TODO:
 * - s3:ListBucket はバケット自体（arn:aws:s3:::<bucketName>）に対して許可
 * - s3:GetObject はオブジェクト（arn:aws:s3:::<bucketName>/*）に対して許可
 * - ワイルドカード Action（s3:* など）は使わない
 */
export function buildS3ReadOnlyPolicy(bucketName: string): PolicyDocument {
  void bucketName;
  // TODO: 実装する
  return { 
    Version: "2012-10-17", 
    Statement: [
      {
        Effect:"Allow",
        Action:["s3:ListBucket"],
        Resource:[`arn:aws:s3:::${bucketName}`]
      },
      {
        Effect:"Allow",
        Action:["s3:GetObject"],
        Resource:[`arn:aws:s3:::${bucketName}/*`]
      }
    ] 
  };
}

function actionMatches(pattern: string, action: string): boolean {
  // TODO: pattern が "*" なら常に一致、それ以外は完全一致
  void pattern;
  void action;
  return (pattern == "*" || pattern == action);
}

function resourceMatches(pattern: string, resource: string): boolean {
  // TODO: 完全一致、または pattern が "/*" で終わる場合は前方一致
  //       （例: "arn:aws:s3:::b/*" は "arn:aws:s3:::b/key" に一致し、
  //             "arn:aws:s3:::b" 自体には一致しない）
  if(pattern == resource){
    return true
  }
  if(pattern.endsWith("/*")){
    return resource.startsWith(pattern.slice(0,-1))
  }
  return false;
}

/**
 * ポリシー文の集まりに対して、action / resource が許可されるかを評価する。
 *
 * TODO:
 * - 一致する Deny が1つでもあれば "Deny"（明示的 Deny が最優先）
 * - 一致する Allow があれば "Allow"
 * - どちらも無ければ "Deny"（暗黙の Deny）
 */
export function evaluatePolicy(
  statements: PolicyStatement[],
  action: string,
  resource: string,
): Effect {
  let allowed = false
  for(const statement of statements){
    const matched = 
      statement.Action.some((a) => actionMatches(a,action)) &&
      statement.Resource.some((r) => resourceMatches(r,resource))
    
    if(!matched){
      continue;
    }

    if(statement.Effect == "Deny"){
      return "Deny"
    }
    allowed = true;
  }

  return allowed ? "Allow" : "Deny";
}
