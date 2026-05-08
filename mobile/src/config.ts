export const DEFAULT_API_BASE_URL = "http://10.0.2.2:8080/api";

export const demoUsers = [
  "alice@demo",
  "bob@demo",
  "carol@demo",
  "dave@demo"
] as const;

export type DemoUser = (typeof demoUsers)[number];

export const deviceId = `rn-${Math.random().toString(16).slice(2, 10)}`;
