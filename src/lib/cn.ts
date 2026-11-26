/** Une nombres de clase ignorando valores vacíos o falsos. */
export function cn(...classNames: Array<string | false | null | undefined>): string {
  return classNames.filter(Boolean).join(" ");
}
