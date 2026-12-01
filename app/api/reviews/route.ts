import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Read the request on every call. Never serve a cached answer.
export const dynamic = "force-dynamic";

type ReviewBody = {
  restaurantId?: unknown;
  rating?: unknown;
  comment?: unknown;
};

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  let body: ReviewBody;

  try {
    body = (await request.json()) as ReviewBody;
  } catch {
    return badRequest("The request body must be valid JSON.");
  }

  const { restaurantId, rating, comment } = body ?? {};

  // Check 1: rating must be a whole number from 1 to 5.
  // Anyone can call this endpoint directly, so we never trust the sender.
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return badRequest("Rating must be a whole number between 1 and 5.");
  }

  // Check 2: comment must be a non-empty string once whitespace is trimmed.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return badRequest("Comment cannot be empty.");
  }

  // Check 3: the restaurant must actually exist. This one is a database lookup.
  if (typeof restaurantId !== "number" || !Number.isInteger(restaurantId)) {
    return badRequest("Restaurant does not exist.");
  }

  const sql = db();

  const restaurant = await sql`
    SELECT id FROM restaurants WHERE id = ${restaurantId}
  `;

  if (restaurant.length === 0) {
    return badRequest(`Restaurant ${restaurantId} does not exist.`);
  }

  // Exactly one row. Nothing else in the database changes.
  const inserted = await sql`
    INSERT INTO reviews (restaurant_id, rating, comment)
    VALUES (${restaurantId}, ${rating}, ${comment.trim()})
    RETURNING id
  `;

  return NextResponse.json(
    { success: true, reviewId: inserted[0].id as number },
    { status: 201 },
  );
}
