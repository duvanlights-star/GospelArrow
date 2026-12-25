// World English Bible. Key by the passage, so editing a lesson's reading
// can never leave a quote from the old passage attached to the new one.
export const featuredVerses: Record<string, { verse: string; text: string }> = {
  "Luke 19:1–10": {
    verse: "Luke 19:10",
    text: "For the Son of Man came to seek and to save that which was lost.",
  },
  "John 3:1–17": {
    verse: "John 3:6",
    text: "That which is born of the flesh is flesh. That which is born of the Spirit is spirit.",
  },
  "Matthew 6:19–34": {
    verse: "Matthew 6:21",
    text: "for where your treasure is, there your heart will be also.",
  },
};

export function scriptureHref(reference: string) {
  const search = reference.trim().replace(/[–—]/g, "-");
  return `https://www.biblegateway.com/passage/?${new URLSearchParams({ search, version: "WEB" })}`;
}
