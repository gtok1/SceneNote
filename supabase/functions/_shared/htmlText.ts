// The first group contains block tags. Quoted attributes may contain a literal ">".
const htmlTag = /<\/?(?:(p|br|div|li|ul|ol|h[1-6]|hr|blockquote|pre)|a|b|i|u|s|em|strong|span|sup|sub|small|code|font)(?=[\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*>/gi;

/** Removes only allow-listed HTML tags. Korean bracket notation such as <중기사> is text (docs/157 D-11). */
export function stripHtmlTags(value: string): string {
  return value.replace(htmlTag, (_tag, block: string | undefined) => block ? " " : "");
}
