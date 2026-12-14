// 4b. VPC: サブネットの種別はルートテーブルで決まる
//
// パブリック／プライベートはサブネットの属性ではなく、
// デフォルトルート（0.0.0.0/0）の向き先で決まる。

export type RouteTarget = "local" | "igw" | "nat" | "vpce";

export interface Route {
  destinationCidr: string; // 例: "10.0.0.0/16", "0.0.0.0/0"
  target: RouteTarget;
}

export type SubnetKind = "public" | "private" | "isolated";

/**
 * ルートテーブルからサブネットの種別を判定する。
 *
 * TODO:
 * - 0.0.0.0/0 → igw なら "public"
 * - 0.0.0.0/0 → nat なら "private"
 * - デフォルトルートが無ければ "isolated"
 */
export function classifySubnet(routes: Route[]): SubnetKind {
  void routes;
  // TODO: 実装する
  const default_route = routes.filter((route) => route.destinationCidr == "0.0.0.0/0")
  if(default_route.length == 0){
    return "isolated"
  }
  return default_route.some((route) => route.target == "igw") ? "public" : "private"
}

/**
 * RFC1918 のプライベートアドレス範囲かどうかを返す。
 *
 * TODO:
 * - 10.0.0.0/8
 * - 172.16.0.0/12（第2オクテットが 16〜31）
 * - 192.168.0.0/16
 */
export function isPrivateIp(ip: string): boolean {
  void ip;
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
