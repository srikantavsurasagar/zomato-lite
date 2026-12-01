import { headers } from "next/headers";

/**
 * Server-only helpers. These run on the server, never in the browser.
 *
 * The pages below really do call GET /api/restaurants/[id] over HTTP,
 * the same contract any other client would use. We just have to build the
 * absolute URL from the incoming request, because on the server there is no
 * "current page address" to resolve a relative path against.
 */

export type ApiReview = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

export type RestaurantPayload = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: ApiReview | null;
  reviews: ApiReview[];
};

async function apiBaseUrl() {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host");
  const protocol = incoming.get("x-forwarded-proto") ?? "http";

  return `${protocol}://${host}`;
}

/** Returns the API response, or null when the restaurant does not exist. */
export async function fetchRestaurant(id: string): Promise<RestaurantPayload | null> {
  const base = await apiBaseUrl();

  const response = await fetch(`${base}/api/restaurants/${id}`, {
    cache: "no-store",
  });

  if (!response.ok) return null;

  return (await response.json()) as RestaurantPayload;
}
