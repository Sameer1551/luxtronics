import React, { useMemo, useState } from "react";
import { FeatherBadgeCheck, FeatherStar } from "../icons";
import { useStore } from "../../state/StoreContext";
import type { ProductReview } from "../../types/product";

interface ProductReviewsProps {
  productId: string;
  productTitle: string;
  initialReviews?: ProductReview[];
}

export function ProductReviews({
  productId,
  productTitle,
  initialReviews = [],
}: ProductReviewsProps) {
  const { getReviewsForProduct, submitProductReview } = useStore();
  const userSubmitted = getReviewsForProduct(productId);
  const allReviews = useMemo(
    () => [...userSubmitted, ...initialReviews],
    [userSubmitted, initialReviews]
  );

  const [sortBy, setSortBy] = useState<"newest" | "highest" | "lowest">(
    "newest"
  );
  const [formOpen, setFormOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const sortedReviews = useMemo(() => {
    const copy = [...allReviews];
    if (sortBy === "highest") {
      return copy.sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === "lowest") {
      return copy.sort((a, b) => a.rating - b.rating);
    }
    return copy.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [allReviews, sortBy]);

  const summary = useMemo(() => {
    if (allReviews.length === 0) return null;
    const total = allReviews.length;
    const avg =
      allReviews.reduce((acc, r) => acc + r.rating, 0) / total;
    const distribution = [5, 4, 3, 2, 1].map((stars) => {
      const count = allReviews.filter((r) => r.rating === stars).length;
      return {
        stars,
        count,
        percent: Math.round((count / total) * 100),
      };
    });
    return { total, avg, distribution };
  }, [allReviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !title.trim() || !comment.trim()) return;
    submitProductReview({
      productId,
      authorName: authorName.trim(),
      rating,
      title: title.trim(),
      comment: comment.trim(),
    });
    setAuthorName("");
    setTitle("");
    setComment("");
    setRating(5);
    setFormOpen(false);
  };

  return (
    <section
      id="reviews"
      className="w-full rounded-3xl border border-neutral-border bg-white p-6 mobile:p-4"
    >
      <div className="grid grid-cols-12 gap-8 mobile:grid-cols-1">
        {/* Left: Summary & Distribution */}
        <div className="col-span-4 mobile:col-span-1">
          <h2 className="font-['Bricolage_Grotesque'] text-[24px] font-[800]">
            Customer Reviews
          </h2>

          {summary ? (
            <div className="mt-4">
              <div className="flex items-center gap-3">
                <span className="font-['Bricolage_Grotesque'] text-[36px] font-[800]">
                  {summary.avg.toFixed(1)}
                </span>
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <FeatherStar key={s} className="h-4 w-4" />
                    ))}
                  </div>
                  <p className="text-caption text-subtext-color">
                    Based on {summary.total}{" "}
                    {summary.total === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {summary.distribution.map((row) => (
                  <div
                    key={row.stars}
                    className="flex items-center gap-2 text-caption"
                  >
                    <span className="w-12 font-semibold">{row.stars} star</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-subtext-color">
                      {row.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-body text-subtext-color">
              No verified customer reviews have been published for{" "}
              <span className="font-medium text-default-font">
                {productTitle}
              </span>{" "}
              yet. Reviews will populate from backend order records once live.
            </p>
          )}

          <div className="mt-6 border-t border-neutral-border pt-5">
            <h3 className="text-body-bold font-body-bold">
              Review this product
            </h3>
            <p className="mt-1 text-caption text-subtext-color">
              Share your experience with other Luxtronics customers.
            </p>
            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="mt-3 w-full cursor-pointer rounded-xl border border-neutral-border bg-neutral-50 py-2.5 text-caption-bold font-caption-bold text-default-font hover:bg-neutral-100"
            >
              {formOpen ? "Cancel review" : "Write a customer review"}
            </button>
          </div>
        </div>

        {/* Right: Review Form + Review List */}
        <div className="col-span-8 mobile:col-span-1">
          {formOpen && (
            <form
              onSubmit={handleSubmit}
              className="mb-6 space-y-3 rounded-2xl border border-neutral-border bg-neutral-50 p-5"
            >
              <h3 className="font-['Bricolage_Grotesque'] text-[18px] font-[700]">
                Submit a Review (Local Preview)
              </h3>
              <div className="grid grid-cols-2 gap-3 mobile:grid-cols-1">
                <input
                  required
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-xl border border-neutral-border bg-white px-3.5 py-2 text-body focus:border-brand-500 focus:outline-none"
                />
                <select
                  value={rating}
                  onChange={(e) =>
                    setRating(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                  }
                  className="rounded-xl border border-neutral-border bg-white px-3.5 py-2 text-body focus:border-brand-500 focus:outline-none"
                >
                  <option value={5}>5 Stars — Excellent</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Average</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </div>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Headline (e.g., Solid battery endurance)"
                className="w-full rounded-xl border border-neutral-border bg-white px-3.5 py-2 text-body focus:border-brand-500 focus:outline-none"
              />
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you like or dislike?"
                className="w-full rounded-xl border border-neutral-border bg-white px-3.5 py-2 text-body focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-neutral-900 px-5 py-2.5 text-caption-bold text-white hover:bg-brand-600"
              >
                Post review
              </button>
            </form>
          )}

          {sortedReviews.length > 0 && (
            <div className="mb-4 flex items-center justify-between">
              <span className="text-body-bold font-body-bold">
                Showing {sortedReviews.length}{" "}
                {sortedReviews.length === 1 ? "review" : "reviews"}
              </span>
              <select
                aria-label="Sort reviews"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "newest" | "highest" | "lowest")
                }
                className="cursor-pointer rounded-xl border border-neutral-border bg-white px-3 py-1.5 text-caption-bold focus:outline-none"
              >
                <option value="newest">Most recent</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </select>
            </div>
          )}

          {sortedReviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-border bg-neutral-50/60 p-8 text-center">
              <p className="text-body font-medium text-subtext-color">
                No reviews yet. Be the first to share feedback using the review
                form.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-neutral-border bg-neutral-50/40 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-default-font">
                        {review.authorName}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <FeatherBadgeCheck className="h-3.5 w-3.5" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <span className="text-caption text-subtext-color">
                      {new Date(review.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <FeatherStar key={i} className="h-3.5 w-3.5" />
                      ))}
                    </span>
                    <h4 className="text-body-bold font-body-bold">
                      {review.title}
                    </h4>
                  </div>

                  <p className="mt-2 text-body text-neutral-700">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

