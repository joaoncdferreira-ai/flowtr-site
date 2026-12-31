/**
 * The address of a visit as our statistics may keep it: of an invite, only that it
 * was one. Its code and whoever sent it are between the people it is for.
 */
export function withoutInvite(url: string): string {
  return url.replace(/^((?:https?:\/\/[^/]+)?\/[ce]\/)[^/?#]+.*$/, "$1[code]");
}
