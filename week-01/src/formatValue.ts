export function formatValue(value: string | number | undefined): string {
  // TODO: typeof で絞り込んで実装する
  // ヒント: undefined の場合だけ先に返すと、残りは string | number になる
  switch(typeof value){
    case "string":
      return value
    
    case "number":
      return `${value}`

    case "undefined":
      return ""
    
    default:
      const _exhaustive: never = value;
      throw new Error(`Unexpected value: ${_exhaustive}`);
  }
}
