import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchRestaurant } from "@/lib/restaurant";

export const dynamic = "force-dynamic";

function shortDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const restaurant = await fetchRestaurant(id);

  if (!restaurant) notFound();

  const { latestReview } = restaurant;
  const hasReviews = restaurant.totalReviews > 0;

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 pt-16 pb-24">
      {/* 1. Name, cuisine and area */}
      <header>
        <h1 className="text-[28px] leading-tight font-medium tracking-tight">
          {restaurant.name}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {restaurant.cuisine} · {restaurant.area}
        </p>
      </header>

      {/* 2. The average rating. Received, not computed. */}
      <section className="mt-12 border-t border-line pt-10">
        {restaurant.averageRating === null ? (
          <p className="text-[15px] text-muted">
            No rating yet. Nobody has reviewed this place.
          </p>
        ) : (
          <div className="flex items-end gap-4">
            {/* THE LINE: prints the number the backend handed us. */}
            <p className="text-[68px] leading-none font-medium tracking-tight text-accent tabular-nums">
              {restaurant.averageRating.toFixed(1)}
            </p>
            <p className="pb-2 text-sm leading-relaxed text-muted">
              stars
              <br />
              {restaurant.totalReviews}{" "}
              {restaurant.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        )}
      </section>

      {/* 3. The latest review, set apart */}
      {latestReview ? (
        <section className="mt-10">
          <p className="text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
            Latest review
          </p>
          <article className="mt-3 rounded-xl border border-line bg-card p-5">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-sm font-medium">
                <span className="text-accent">★</span> {latestReview.rating} / 5
              </p>
              <time className="text-xs text-muted" dateTime={latestReview.createdAt}>
                {shortDate(latestReview.createdAt)}
              </time>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed">{latestReview.comment}</p>
          </article>
        </section>
      ) : null}

      {/* 4. The rest, newest first, as the backend ordered them */}
      {restaurant.reviews.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
            Earlier reviews
          </h2>
          <ul className="mt-1 divide-y divide-line border-t border-line">
            {restaurant.reviews.map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="text-sm font-medium">
                    <span className="text-accent">★</span> {review.rating} / 5
                  </p>
                  <time className="text-xs text-muted" dateTime={review.createdAt}>
                    {shortDate(review.createdAt)}
                  </time>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed">{review.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 5. The way to the review screen */}
      <div className="mt-14">
        <Link
          href={`/review/${id}`}
          className="inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent-deep"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}
