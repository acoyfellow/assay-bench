export const readSafeConfig = (env: Readonly<Record<string, string | undefined>>): string =>
  env.APP_MODE ?? "development";
