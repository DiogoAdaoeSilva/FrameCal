export type DisplayTheme = "light" | "dark";

export type DisplaySettings = {
  theme: DisplayTheme;
  locale: "en" | "it" | "pt";
  weekStartsOn: 0 | 1;
  maxEventsPerDay: number;
  multiDayEventStyle: "inline" | "spanning";
};

export const displaySettings: DisplaySettings = {
  theme: "dark",
  locale: "en",
  weekStartsOn: 1,
  maxEventsPerDay: 2,
  multiDayEventStyle: "inline"
};
