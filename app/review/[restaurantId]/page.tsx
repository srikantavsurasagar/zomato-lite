import { notFound } from "next/navigation";
import { fetchRestaurant } from "@/lib/restaurant";
import ReviewForm from "./review-form";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const { restaurantId } = await params;

  // We only need the name here, so I know what I am reviewing.
  const restaurant = await fetchRestaurant(restaurantId);

  if (!restaurant) notFound();

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 pt-16 pb-24">
      <header>
        <p className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
          Write a review
        </p>
        <h1 className="mt-3 text-[28px] leading-tight font-medium tracking-tight">
          {restaurant.name}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {restaurant.cuisine} · {restaurant.area}
        </p>
      </header>

      <ReviewForm restaurantId={Number(restaurantId)} />
    </main>
  );
}
