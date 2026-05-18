import { Link, useNavigate } from "react-router-dom";
import { FormEvent, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useRecommendationsQuery, useRestaurantsQuery } from "../features/restaurants/restaurants.api";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { RestaurantCard } from "../components/RestaurantCard";
import { SectionHeader } from "../components/SectionHeader";
import { Skeleton } from "../components/Skeleton";

const HomePage = () => {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const navigate = useNavigate();

  const recommendationsQuery = useRecommendationsQuery();
  const popularQuery = useRestaurantsQuery({ limit: 6 });

  const personalized = recommendationsQuery.data?.data.personalized ?? [];
  const popular = useMemo(() => {
    if (recommendationsQuery.data?.data.popular?.length) {
      return recommendationsQuery.data.data.popular;
    }
    return popularQuery.data?.data ?? [];
  }, [recommendationsQuery.data?.data.popular, popularQuery.data?.data]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search) params.append("q", search);
    if (city) params.append("city", city);
    navigate(`/restaurants?${params.toString()}`);
  };

  return (
    <div className="container-app space-y-16 py-10">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/20 via-cyan-500/10 to-orange-400/20 px-6 py-12 shadow-glow md:px-12">
        <div className="max-w-3xl space-y-6">
          <p className="inline-flex rounded-full border border-mint/35 bg-mint/20 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-mint">
            Premium Reservation Platform
          </p>
          <h1 className="heading-xl">Discover, reserve, and review the finest restaurants effortlessly.</h1>
          <p className="max-w-2xl text-base text-fog/75">
            Smart recommendations, real-time availability, and frictionless booking with optional upfront payments.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="glass mt-8 grid gap-4 rounded-2xl p-4 md:grid-cols-[1fr_220px_140px] md:items-end"
        >
          <Input label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Steakhouse, sushi, brunch..." />
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="New York" />
          <Button type="submit" className="w-full">
            Explore
          </Button>
        </form>
      </section>

      {personalized.length > 0 ? (
        <section className="space-y-6">
          <SectionHeader
            eyebrow="Tailored For You"
            title="Personalized Picks"
            subtitle="Generated from your search behavior, review patterns, and trending spots."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {personalized.map((restaurant) => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <SectionHeader
            eyebrow="Trending"
            title="Popular Restaurants"
            subtitle="High-rated venues with strong booking activity."
          />
          <Link to="/restaurants" className="inline-flex items-center gap-2 text-sm text-mint">
            See all <ArrowRight size={14} />
          </Link>
        </div>
        {(recommendationsQuery.isLoading || popularQuery.isLoading) && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((restaurant) => (
            <RestaurantCard key={restaurant._id} restaurant={restaurant} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
