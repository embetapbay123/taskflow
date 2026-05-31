import { Topbar } from "@/components/topbar";
import { ReviewsWorkspace } from "@/components/reviews-workspace";
import { getReviewOverview } from "@/lib/repository";

export default async function ReviewsPage() {
  const overview = await getReviewOverview();

  return (
    <>
      <Topbar
        title="Đánh giá hiệu suất"
        subtitle="Performance review foundation: cycle setup, self/manager/peer entries, KPI+OKR pulled score và bonus preview."
      />
      <ReviewsWorkspace {...overview} />
    </>
  );
}

