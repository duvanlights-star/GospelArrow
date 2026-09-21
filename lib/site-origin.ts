function validOrigin(value: string | undefined) {
  if (!value) return null;

  try {
    const url = new URL(value.includes("://") ? value : `https://${value}`);
    if (url.protocol !== "https:" && !(process.env.NODE_ENV === "development" && url.protocol === "http:")) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function siteOrigin() {
  return validOrigin(process.env.NEXT_PUBLIC_SITE_URL)
    ?? validOrigin(process.env.SITE_URL)
    ?? validOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL)
    ?? (process.env.NODE_ENV === "development" ? "http://localhost:3000" : null);
}
