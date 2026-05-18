import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { SectionHeader } from "../components/SectionHeader";
import { Skeleton } from "../components/Skeleton";
import { useRestaurantQuery } from "../features/restaurants/restaurants.api";
import { useCreateReviewMutation, useReplyReviewMutation, useRestaurantReviewsQuery } from "../features/reviews/reviews.api";
import { useAuth } from "../hooks/useAuth";

const RestaurantDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const restaurantQuery = useRestaurantQuery(id);
  const reviewsQuery = useRestaurantReviewsQuery(id);
  const createReviewMutation = useCreateReviewMutation(id);
  const replyMutation = useReplyReviewMutation(id);

  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});

  const restaurant = restaurantQuery.data?.data;
  const reviews = reviewsQuery.data?.data ?? [];

  const submitReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    await createReviewMutation.mutateAsync({ rating, text: text.trim() });
    setText("");
    setRating(5);
  };

  if (restaurantQuery.isLoading) {
    return (
      <div className="container-app space-y-4 py-10">
        <Skeleton className="h-72" />
        <Skeleton className="h-20" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container-app py-12">
        <p className="text-fog/70">Restaurant not found.</p>
      </div>
    );
  }

  return (
    <div className="container-app space-y-10 py-10">
      <section className="glass overflow-hidden rounded-3xl">
        <div className="relative h-72">
          <img
            src={restaurant.images[0] ?? "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200&q=80"}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
          <div className="absolute bottom-0 p-6">
            <h1 className="text-4xl font-semibold text-white">{restaurant.name}</h1>
            <p className="mt-2 inline-flex items-center gap-1 text-sm text-fog/75">
              <MapPin size={14} />
              {restaurant.location.address}
            </p>
            <div className="mt-3 flex items-center gap-2 text-sm text-white">
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/20 px-3 py-1 text-mint">
                <Star size={14} />
                {restaurant.ratingAverage.toFixed(1)}
              </span>
              <span>{restaurant.cuisine.join(", ")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap gap-3">
        <Link to={`/booking/${restaurant._id}`}>
          <Button>Book a Table</Button>
        </Link>
        {restaurant.features?.map((feature) => (
          <span key={feature} className="rounded-full border border-white/20 px-3 py-1 text-xs text-fog/70">
            {feature}
          </span>
        ))}
      </section>

      <section className="space-y-6">
        <SectionHeader title="Guest Reviews" subtitle="Share your dining experience and help others discover great places." />

        {user?.role === "user" ? (
          <form onSubmit={submitReview} className="glass grid gap-3 rounded-2xl p-4">
            <Input
              label="Rating (1-5)"
              type="number"
              min={1}
              max={5}
              value={rating}
              onChange={(event) => setRating(Number(event.target.value))}
            />
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-wide text-fog/70">Review</span>
              <textarea
                className="h-28 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white focus:border-mint/50 focus:outline-none"
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            </label>
            <div>
              <Button type="submit" disabled={createReviewMutation.isPending}>
                {createReviewMutation.isPending ? "Posting..." : "Post Review"}
              </Button>
            </div>
          </form>
        ) : null}

        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review._id} className="glass rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium text-white">{review.user?.name ?? "Guest"}</p>
                <span className="rounded-full bg-mint/15 px-2 py-1 text-xs text-mint">{review.rating}/5</span>
              </div>
              <p className="mt-3 text-sm text-fog/75">{review.text}</p>

              {review.ownerReply ? (
                <div className="mt-4 rounded-xl border border-mint/30 bg-mint/10 p-3 text-sm text-fog">
                  <p className="mb-1 text-xs uppercase tracking-wide text-mint">Owner reply</p>
                  {review.ownerReply.text}
                </div>
              ) : null}

              {(user?.role === "owner" || user?.role === "admin") && !review.ownerReply ? (
                <form
                  className="mt-3 flex flex-col gap-2 sm:flex-row"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const content = replyDraft[review._id];
                    if (!content) return;
                    replyMutation.mutate({ reviewId: review._id, text: content });
                    setReplyDraft((prev) => ({ ...prev, [review._id]: "" }));
                  }}
                >
                  <Input
                    placeholder="Write owner reply..."
                    value={replyDraft[review._id] ?? ""}
                    onChange={(event) => setReplyDraft((prev) => ({ ...prev, [review._id]: event.target.value }))}
                  />
                  <Button variant="secondary" type="submit">
                    Reply
                  </Button>
                </form>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default RestaurantDetailPage;

