import { CommunityPostDetail, communityPostMetadata } from "@/components/posts/CommunityPostDetail";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps) {
  return communityPostMetadata((await params).id, "testimony");
}

export default async function TestimonyDetailPage({ params }: PageProps) {
  return <CommunityPostDetail id={(await params).id} type="testimony" />;
}
