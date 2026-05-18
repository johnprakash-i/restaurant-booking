import { Types } from "mongoose";
import { ReviewModel } from "../models/review.model";
import { RestaurantModel } from "../models/restaurant.model";

export const recalculateRestaurantRating = async (restaurantId: string): Promise<void> => {
  const result = await ReviewModel.aggregate<{ average: number; count: number }>([
    {
      $match: {
        restaurant: new Types.ObjectId(restaurantId)
      }
    },
    {
      $group: {
        _id: null,
        average: { $avg: "$rating" },
        count: { $sum: 1 }
      }
    }
  ]);

  const aggregate = result[0];
  await RestaurantModel.findByIdAndUpdate(restaurantId, {
    ratingAverage: aggregate ? Number(aggregate.average.toFixed(2)) : 0,
    ratingCount: aggregate?.count ?? 0
  });
};

