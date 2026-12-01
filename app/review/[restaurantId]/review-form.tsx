"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STARS = [1, 2, 3, 4, 5];

export default function ReviewForm({ restaurantId }: { restaurantId: number }) {
  const router = useRouter();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Kindness, not safety: stops honest users making honest mistakes.
  // The backend still checks everything, because anyone can call it directly.
  const ready = rating > 0 && comment.trim().length > 0 && !submitting;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, rating, comment }),
      });

      if (response.ok) {
        router.push(`/restaurant/${restaurantId}`);
        return;
      }

      // Show exactly what the backend said. Never invent our own message.
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "The server rejected the review.");
      setSubmitting(false);
    } catch {
      setError("Could not reach the server.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10">
      <fieldset>
        <legend className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
          Your rating
        </legend>
        <div className="mt-3 flex gap-2">
          {STARS.map((value) => {
            const filled = value <= rating;

            return (
              <button
                key={value}
                type="button"
                aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                aria-pressed={value === rating}
                onClick={() => setRating(value)}
                className={`h-12 w-12 rounded-lg border text-2xl leading-none transition-colors ${
                  filled
                    ? "border-accent bg-accent text-paper"
                    : "border-line bg-card text-muted hover:border-accent hover:text-accent"
                }`}
              >
                ★
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-8">
        <label
          htmlFor="comment"
          className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase"
        >
          Your comment
        </label>
        <textarea
          id="comment"
          rows={4}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="What did you eat? How was it?"
          className="mt-3 w-full resize-none rounded-lg border border-line bg-card p-4 text-[15px] leading-relaxed outline-none placeholder:text-muted/60 focus:border-accent"
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-accent"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!ready}
        className="mt-8 w-full rounded-lg bg-accent px-5 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent-deep disabled:cursor-not-allowed disabled:opacity-40"
      >
        {submitting ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
