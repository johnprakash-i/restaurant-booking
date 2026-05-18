import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { Input } from "../components/Input";
import { RestaurantCard } from "../components/RestaurantCard";
import { SectionHeader } from "../components/SectionHeader";
import { Select } from "../components/Select";
import { Skeleton } from "../components/Skeleton";
import { useRestaurantsQuery } from "../features/restaurants/restaurants.api";

const RestaurantListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => ({
      q: searchParams.get("q") ?? "",
      cuisine: searchParams.get("cuisine") ?? "",
      city: searchParams.get("city") ?? "",
      priceRange: searchParams.get("priceRange") ?? "",
      minRating: Number(searchParams.get("minRating") || 0) || undefined,
      page: Number(searchParams.get("page") || "1"),
      limit: 12
    }),
    [searchParams]
  );

  const restaurantsQuery = useRestaurantsQuery(filters);
  const restaurants = restaurantsQuery.data?.data ?? [];

  return (
    <div className="container-app space-y-8 py-10">
      <SectionHeader
        eyebrow="Find Restaurants"
        title="Search & Filter"
        subtitle="Filter by cuisine, city, price range, and rating with indexed backend queries."
      />

      <div className="glass grid gap-3 rounded-2xl p-4 md:grid-cols-5">
        <Input
          label="Search"
          defaultValue={filters.q}
          onBlur={(event) => {
            searchParams.set("q", event.target.value);
            setSearchParams(searchParams);
          }}
        />
        <Input
          label="City"
          defaultValue={filters.city}
          onBlur={(event) => {
            searchParams.set("city", event.target.value);
            setSearchParams(searchParams);
          }}
        />
        <Input
          label="Cuisine"
          defaultValue={filters.cuisine}
          onBlur={(event) => {
            searchParams.set("cuisine", event.target.value);
            setSearchParams(searchParams);
          }}
        />
        <Select
          label="Price"
          defaultValue={filters.priceRange}
          onChange={(event) => {
            searchParams.set("priceRange", event.target.value);
            setSearchParams(searchParams);
          }}
        >
          <option value="">Any</option>
          <option value="$">$</option>
          <option value="$$">$$</option>
          <option value="$$$">$$$</option>
          <option value="$$$$">$$$$</option>
        </Select>
        <Select
          label="Minimum Rating"
          defaultValue={filters.minRating?.toString() ?? ""}
          onChange={(event) => {
            searchParams.set("minRating", event.target.value);
            setSearchParams(searchParams);
          }}
        >
          <option value="">Any</option>
          <option value="3">3+</option>
          <option value="4">4+</option>
          <option value="4.5">4.5+</option>
        </Select>
      </div>

      {restaurantsQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      ) : null}

      {!restaurantsQuery.isLoading && restaurants.length === 0 ? (
        <EmptyState title="No restaurants found" description="Try broadening your filters or searching another city." />
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {restaurants.map((restaurant) => (
          <RestaurantCard key={restaurant._id} restaurant={restaurant} />
        ))}
      </div>
    </div>
  );
};

export default RestaurantListingPage;

