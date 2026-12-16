/** Runtime configuration, read once from the environment with local-dev defaults. */
export const config = {
  databaseUrl:
    process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5433/homeplatform',
  port: Number(process.env.PORT ?? 4000),
};
