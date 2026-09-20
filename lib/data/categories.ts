export const talentCategories = [
  { value: "preaching", label: "Preaching & Evangelism" },
  { value: "worship", label: "Worship & Music" },
  { value: "teaching", label: "Bible Teaching" },
  { value: "media", label: "Creative Media" },
  { value: "prayer", label: "Prayer & Encouragement" },
  { value: "writing", label: "Christian Writing" },
] as const;

export const testimonyCategories = [
  { value: "salvation", label: "Salvation & Faith" },
  { value: "healing", label: "Healing & Recovery" },
  { value: "deliverance", label: "Deliverance & Freedom" },
  { value: "provision", label: "Provision & Breakthrough" },
  { value: "restoration", label: "Restoration & Hope" },
  { value: "answered-prayer", label: "Answered Prayer" },
  { value: "faith-journey", label: "Faith Journey" },
] as const;

const categoryLabels = new Map([
  ...talentCategories.map((item) => [item.value, item.label] as const),
  ["singing", "Worship & Music"],
  ["youtube", "Creative Media"],
  ...testimonyCategories.map((item) => [item.value, item.label] as const),
]);

export function categoryLabel(value: string) {
  return categoryLabels.get(value) ?? value.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
