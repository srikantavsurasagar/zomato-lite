import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// The numbers must be computed fresh on every request.
export const dynamic = "force-dynamic";

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string | Date;
};

function toReview(row: ReviewRow) {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId)) {
    return NextResponse.json(
      { error: `Restaurant ${id} was not found.` },
      { status: 404 },
    );
  }

  const sql = db();

  const restaurants = await sql`
    SELECT id, name, cuisine, area
    FROM restaurants
    WHERE id = ${restaurantId}
  `;

  if (restaurants.length === 0) {
    return NextResponse.json(
      { error: `Restaurant ${id} was not found.` },
      { status: 404 },
    );
  }

  const restaurant = restaurants[0];

  // The three lines that are the entire intelligence of the product.
  // Nothing here is stored. These are answers, computed right now.
  const stats = await sql`
    SELECT
      AVG(rating)     AS average_rating,
      COUNT(*)::int   AS total_reviews
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `;

  const rows = (await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC, id DESC
  `) as ReviewRow[];

  const rawAverage = stats[0]?.average_rating;
  const totalReviews = (stats[0]?.total_reviews as number) ?? 0;

  // null means "no answer yet". 0 would wrongly claim a rating of zero.
  const averageRating =
    rawAverage === null || rawAverage === undefined
      ? null
      : Math.round(Number(rawAverage) * 10) / 10;

  // Newest first, take one as the highlight, the rest as the list.
  const [newest, ...older] = rows;

  return NextResponse.json({
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating,
    totalReviews,
    latestReview: newest ? toReview(newest) : null,
    reviews: older.map(toReview),
  });
}
