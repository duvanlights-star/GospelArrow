export type SitePublicInfo = {
  contact_email: string;
  operator_name: string;
  operator_country: string;
  retention_notice: string;
  featured_post_id: string | null;
};

export const publicInfoColumns = "contact_email,operator_name,operator_country,retention_notice,featured_post_id";
export const emptyPublicInfo: SitePublicInfo = {
  contact_email: "", operator_name: "", operator_country: "",
  retention_notice: "", featured_post_id: null,
};

// Keep mailto links free of URL query parameters and control characters.
export function isPublicContactEmail(value: string) {
  return value.length <= 254 && /^[A-Z0-9._+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value);
}

export function normalizePublicInfo(value: Partial<SitePublicInfo> | null): SitePublicInfo {
  const email = value?.contact_email?.trim() ?? "";
  return {
    contact_email: isPublicContactEmail(email) ? email : "",
    operator_name: value?.operator_name?.trim() ?? "",
    operator_country: value?.operator_country?.trim() ?? "",
    retention_notice: value?.retention_notice?.trim() ?? "",
    featured_post_id: value?.featured_post_id ?? null,
  };
}

export function hasPublicOperatorDetails(info: SitePublicInfo) {
  return Boolean(info.contact_email && info.operator_name && info.operator_country);
}
