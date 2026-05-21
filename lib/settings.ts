export type DisplayTheme = "light" | "dark";

export type DisplaySettings = {
  theme: DisplayTheme;
  locale: "en" | "it" | "pt";
  weekStartsOn: 0 | 1;
  maxEventsPerDay: number;
};

export const displaySettings: DisplaySettings = {
  theme: "light",
  locale: "en",
  weekStartsOn: 1,
  maxEventsPerDay: 3
};
