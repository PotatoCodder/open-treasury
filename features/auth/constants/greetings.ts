/**
 * Hero greeting statements randomly displayed on the login/signup page.
 */
// export const HERO_GREETINGS = [
//   "Welcome back!",
//   "Good to see you.",
//   "Zero trust. Full control.",
//   "Chain. Chain. Chain",
// ] as const;

export type TimeOfDay = "morning" | "afternoon" | "evening";

export const TIME_GREETINGS: Record<TimeOfDay, string> = {
  morning: "Good morning.",
  afternoon: "Good afternoon.",
  evening: "Good evening.",
};