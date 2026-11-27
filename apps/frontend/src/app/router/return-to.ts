export function safeReturnTo(value: string | null): string {
  if (!value?.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  const base = "https://panel.invalid";
  const url = new URL(value, base);
  if (
    url.origin !== base ||
    url.pathname.startsWith("//") ||
    url.pathname.replace(/\/+$/, "") === "/login"
  )
    return "/";
  return url.pathname + url.search + url.hash;
}
