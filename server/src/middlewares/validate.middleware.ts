import { AnyZodObject, ZodEffects } from "zod";
import { NextFunction, Request, Response } from "express";

type Schema = AnyZodObject | ZodEffects<AnyZodObject>;

export const validate = (schema: Schema) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    schema.parse({
      body: req.body,
      params: req.params,
      query: req.query
    });
    next();
  };
};

