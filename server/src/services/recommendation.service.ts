import { SearchHistoryModel } from "../models/search-history.model";
import { RestaurantModel } from "../models/restaurant.model";

export const trackSearchHistory = async (input: {
  userId: string;
  query?: string;
  cuisine?: string;
  city?: string;
}): Promise<void> => {
  await SearchHistoryModel.create({
    user: input.userId,
    query: input.query,
    cuisine: input.cuisine,
    city: input.city
  });
};

export const getRecommendations = async (userId?: string) => {
  const popular = await RestaurantModel.find({ isActive: true })
    .sort({ ratingAverage: -1, reservationsCount: -1, createdAt: -1 })
    .limit(8);

  if (!userId) {
    return {
      personalized: [],
      popular
    };
  }

  const recentSearches = await SearchHistoryModel.find({ user: userId }).sort({ createdAt: -1 }).limit(20);
  const cuisineFrequency = new Map<string, number>();
  const cityFrequency = new Map<string, number>();

  for (const item of recentSearches) {
    if (item.cuisine) {
      cuisineFrequency.set(item.cuisine, (cuisineFrequency.get(item.cuisine) ?? 0) + 1);
    }
    if (item.city) {
      cityFrequency.set(item.city, (cityFrequency.get(item.city) ?? 0) + 1);
    }
  }

  const favoriteCuisines = [...cuisineFrequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cuisine]) => cuisine);
  const favoriteCities = [...cityFrequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([city]) => city);

  const personalized = await RestaurantModel.find({
    isActive: true,
    $or: [{ cuisine: { $in: favoriteCuisines } }, { "location.city": { $in: favoriteCities } }]
  })
    .sort({ ratingAverage: -1, reservationsCount: -1 })
    .limit(8);

  return {
    personalized,
    popular
  };
};

