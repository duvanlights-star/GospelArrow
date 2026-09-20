export type TalentCategory = "preaching" | "worship" | "teaching" | "media" | "prayer" | "writing" | "singing" | "youtube";
export type TestimonySubject = "healing" | "salvation" | "provision" | "deliverance" | "restoration" | "answered-prayer" | "faith-journey";

export type ContentItem = {
  id: string | number;
  title: string;
  author: string;
  avatar: string;
  time: string;
  excerpt: string;
  likes: number;
  comments: number;
  videoId?: string;
};

export type Talent = ContentItem & { category: TalentCategory };
export type Testimony = ContentItem & { subject: TestimonySubject };
