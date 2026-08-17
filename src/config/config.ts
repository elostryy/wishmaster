export const config = {
  PORT: String(process.env.PORT ?? '8080'),
  MONGODB_URI: String(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/wishmaster'),
  JWT_SECRET: String(process.env.JWT_SECRET ?? 'wishmaster-dev-secret'),
  DEFAULT_ACCESS_TOKEN: String(
    process.env.DEFAULT_ACCESS_TOKEN ??
      [
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
        'eyJzdWIiOiJkYzg2MTU0ZS1mNDZlLTQzN2ItOWI5ZC1iYjliYTE2YTViMjciLCJ1c2VybmFtZSI6ImFkbWluIiwidHlwZSI6ImFkbWluIiwiaWF0IjoxNzg1NzkyODkwfQ',
        'Imd3SSU-B3QwCNWd9uql-mRRZ5M_6sQwYyzhDu4trHk',
      ].join('.'),
  ),
  FBI_CACHE_TTL_MS: Number(process.env.FBI_CACHE_TTL_MS ?? 2 * 60 * 60 * 1000),
  DUMMY_JSON_URL: String(process.env.DUMMY_JSON_URL ?? 'https://dummyjson.com'),
};
