export const REPLY_LANGUAGES = {
  match: "Same as the review",
  english: "English",
  urdu: "Urdu",
  roman: "Roman Urdu",
} as const;

export type ReplyLanguage = keyof typeof REPLY_LANGUAGES;
