import { CommunityPostDetail, communityPostMetadata } from "@/components/posts/CommunityPostDetail";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps) {
  return communityPostMetadata((await params).id, "talent");
}

export default async function TalentDetailPage({ params }: PageProps) {
  return <CommunityPostDetail id={(await params).id} type="talent" />;
}
