import Joi from 'joi';

export const sortOptions = [
  'popularity.desc',
  'popularity.asc',
  'vote_average.desc',
  'vote_average.asc',
  'primary_release_date.desc',
  'primary_release_date.asc',
] as const;

export interface DiscoverFilters {
  genre?: number;
  year?: number;
  sortBy: (typeof sortOptions)[number];
}

export const discoverMoviesSchema = Joi.object<DiscoverFilters>({
  genre: Joi.number().integer().positive().optional(),
  year: Joi.number().integer().min(1888).max(new Date().getFullYear()).optional(),
  sortBy: Joi.string()
    .valid(...sortOptions)
    .default('popularity.desc'),
}).unknown(false);
