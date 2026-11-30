import Joi from 'joi';
import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

export function loadEnv() {
  // This relative location works from both src/config and dist/config.
  config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)), quiet: true });
  const { value, error } = Joi.object({
    TMDB_API_KEY: Joi.string().trim().required(),
    PORT: Joi.number().integer().min(1).max(65535).default(3001),
  })
    .unknown(true)
    .validate(process.env);
  if (error) {
    // Never interpolate environment values or Joi's full error context.
    throw new Error(
      'Invalid configuration. Set TMDB_API_KEY in the root .env and use a valid PORT (1–65535).',
    );
  }
  return value as { TMDB_API_KEY: string; PORT: number };
}
