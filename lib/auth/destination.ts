// Next has already decoded both search parameters and request cookies.
// Only accept a local page path, keeping its query and fragment intact.
export function safeLoginDestination(value: string | null | undefined): string {
  if (!value || /[\s\\]/.test(value)) return "/";
  const [path] = value.split(/[?#]/, 1);
  if (path !== "/" && !/^\/[\w-]+(?:\/[\w-]+)*\/?$/.test(path)) return "/";
  if (/^\/(?:api|auth|login)(?:\/|$)/i.test(path)) return "/";
  return value;
}
