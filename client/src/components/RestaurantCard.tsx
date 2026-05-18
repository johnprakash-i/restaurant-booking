import { Link } from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import { Restaurant } from "../types";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  const cover = restaurant.images[0] ?? "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80";

  return (
    <Link
      to={`/restaurants/${restaurant._id}`}
      className="glass group block overflow-hidden rounded-2xl transition hover:-translate-y-1"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={cover}
          alt={restaurant.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
        <div className="absolute bottom-3 left-3 inline-flex items-center rounded-full bg-black/40 px-3 py-1 text-xs text-white">
          {restaurant.priceRange}
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-4">
          <h3 className="line-clamp-1 text-lg font-semibold text-white">{restaurant.name}</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-mint/20 px-2.5 py-1 text-xs font-medium text-mint">
            <Star size={13} /> {restaurant.ratingAverage.toFixed(1)}
          </span>
        </div>

        <p className="line-clamp-1 text-sm text-fog/70">{restaurant.cuisine.join(", ")}</p>
        <p className="inline-flex items-center gap-1 text-xs text-fog/65">
          <MapPin size={13} />
          {restaurant.location.address}
        </p>
      </div>
    </Link>
  );
};

