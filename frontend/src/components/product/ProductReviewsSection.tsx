"use client";

import { useMemo, useState } from "react";
import { Flag, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import type { ProductReview, ReviewSummary } from "@/types/product";
import { ICON_DEFAULTS } from "@/lib/tokens";

interface ProductReviewsSectionProps {
  summary: ReviewSummary;
  reviews: ProductReview[];
}

type ReviewSort = "recent" | "highest" | "lowest" | "helpful";

const REVIEWS_PER_PAGE = 2;

export function ProductReviewsSection({
  summary,
  reviews,
}: ProductReviewsSectionProps) {
  const [sortBy, setSortBy] = useState<ReviewSort>("recent");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [votes, setVotes] = useState<Record<string, "up" | "down">>({});
  const [reported, setReported] = useState<Record<string, boolean>>({});

  const filteredAndSorted = useMemo(() => {
    const base = ratingFilter
      ? reviews.filter((r) => r.rating === ratingFilter)
      : [...reviews];

    switch (sortBy) {
      case "highest":
        base.sort((a, b) => b.rating - a.rating);
        break;
      case "lowest":
        base.sort((a, b) => a.rating - b.rating);
        break;
      case "helpful":
        base.sort((a, b) => {
          const aScore = a.helpfulCount + (votes[a.id] === "up" ? 1 : 0);
          const bScore = b.helpfulCount + (votes[b.id] === "up" ? 1 : 0);
          return bScore - aScore;
        });
        break;
      case "recent":
      default:
        base.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }
    return base;
  }, [reviews, ratingFilter, sortBy, votes]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / REVIEWS_PER_PAGE)
  );
  const safePage = Math.min(page, totalPages - 1);
  const visibleReviews = filteredAndSorted.slice(
    safePage * REVIEWS_PER_PAGE,
    safePage * REVIEWS_PER_PAGE + REVIEWS_PER_PAGE
  );

  const handleVote = (reviewId: string, dir: "up" | "down") => {
    setVotes((prev) => {
      if (prev[reviewId]) return prev;
      return { ...prev, [reviewId]: dir };
    });
  };

  return (
    <section
      id="customer-reviews"
      aria-labelledby="reviews-heading"
      className="space-y-6 border-t border-border-subtle pt-8 lg:pt-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
            Customer Feedback · Demonstration Mode
          </p>
          <h2
            id="reviews-heading"
            className="font-display text-2xl sm:text-3xl font-medium text-ink-primary"
          >
            Customer Reviews &amp; Ratings
          </h2>
        </div>

        <span className="rounded-full border border-accent-gold-border bg-accent-gold-muted px-3 py-1 text-[11px] font-medium text-accent-gold">
          Sample Demo Reviews (Not Verified Buyer Feedback)
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Rating Distribution */}
        <aside className="lg:col-span-4 rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-5">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-4xl font-medium text-ink-primary">
              {summary.averageRating.toFixed(1)}
            </span>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1 text-accent-gold">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={14}
                    fill={
                      idx < Math.round(summary.averageRating)
                        ? "currentColor"
                        : "none"
                    }
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-xs text-ink-muted">
                Based on {summary.totalCount} sample demo reviews
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {([5, 4, 3, 2, 1] as const).map((star) => {
              const count = summary.distribution[star] ?? 0;
              const pct =
                summary.totalCount > 0
                  ? Math.round((count / summary.totalCount) * 100)
                  : 0;
              const active = ratingFilter === star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    setRatingFilter(active ? null : star);
                    setPage(0);
                  }}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-3 rounded-lg px-2 py-1 text-xs transition-colors ${
                    active ? "bg-bg-elevated text-accent-gold" : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  <span className="w-10 text-left font-mono">{star} ★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg-primary">
                    <div
                      className="h-full bg-accent-gold"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-ink-muted">
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>

          {ratingFilter && (
            <button
              type="button"
              onClick={() => {
                setRatingFilter(null);
                setPage(0);
              }}
              className="text-xs text-accent-gold underline underline-offset-4"
            >
              Show all ratings
            </button>
          )}
        </aside>

        {/* Right: Review List + Controls */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-charcoal px-4 py-3">
            <p className="text-xs text-ink-muted">
              Showing {visibleReviews.length} of {filteredAndSorted.length} sample reviews
            </p>

            <div className="flex items-center gap-2">
              <label htmlFor="review-sort" className="text-xs text-ink-muted">
                Sort by:
              </label>
              <select
                id="review-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as ReviewSort);
                  setPage(0);
                }}
                className="h-8 rounded-lg border border-border-strong bg-bg-primary px-2.5 text-xs text-ink-primary focus:border-accent-gold focus:outline-none"
              >
                <option value="recent">Most Recent</option>
                <option value="highest">Highest Rating</option>
                <option value="lowest">Lowest Rating</option>
                <option value="helpful">Most Helpful</option>
              </select>
            </div>
          </div>

          {visibleReviews.length === 0 ? (
            <div className="rounded-xl border border-border-subtle bg-bg-charcoal p-8 text-center text-sm text-ink-muted">
              No sample reviews match the selected star filter.
            </div>
          ) : (
            <div className="space-y-4">
              {visibleReviews.map((review) => {
                const userVote = votes[review.id];
                const helpfulDisplay =
                  review.helpfulCount + (userVote === "up" ? 1 : 0);
                return (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-border-subtle bg-bg-charcoal p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-medium text-ink-primary">
                          {review.author}
                        </span>
                        <span className="rounded border border-border-strong bg-bg-primary px-2 py-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
                          Demo Sample
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-ink-muted">
                        {review.createdAt}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-accent-gold">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={13}
                          fill={idx < review.rating ? "currentColor" : "none"}
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    <h3 className="text-sm font-medium text-ink-primary">
                      {review.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                      {review.content}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-xs text-ink-muted">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={Boolean(userVote)}
                          onClick={() => handleVote(review.id, "up")}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition-colors ${
                            userVote === "up"
                              ? "border-accent-gold text-accent-gold"
                              : "border-border-strong bg-bg-primary hover:border-accent-gold-border"
                          }`}
                        >
                          <ThumbsUp size={12} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                          <span>Helpful ({helpfulDisplay})</span>
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(userVote)}
                          onClick={() => handleVote(review.id, "down")}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition-colors ${
                            userVote === "down"
                              ? "border-accent-gold text-accent-gold"
                              : "border-border-strong bg-bg-primary hover:border-accent-gold-border"
                          }`}
                        >
                          <ThumbsDown size={12} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                          <span>Not Helpful</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={Boolean(reported[review.id])}
                        onClick={() =>
                          setReported((prev) => ({ ...prev, [review.id]: true }))
                        }
                        className="inline-flex items-center gap-1 hover:text-accent-gold disabled:text-accent-gold"
                      >
                        <Flag size={12} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                        <span>
                          {reported[review.id] ? "Reported (Demo)" : "Report"}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Review Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-lg border border-border-strong bg-bg-charcoal px-3 py-1.5 text-xs text-ink-primary disabled:opacity-40"
              >
                Previous
              </button>
              <span className="font-mono text-xs text-ink-muted">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded-lg border border-border-strong bg-bg-charcoal px-3 py-1.5 text-xs text-ink-primary disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

