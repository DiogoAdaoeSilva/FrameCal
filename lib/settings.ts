export type DisplayTheme = "light" | "dark";
export type Language = "en" | "it" | "pt";
export type CalendarView = "month";
export type MultiDayEventStyle = "inline" | "spanning";

export type CalendarSource = {
  id: string;
  name: string;
  type: "ical";
  url: string;
  visible: boolean;
};

export type DisplaySettings = {
  theme: DisplayTheme;
  calendarView: CalendarView;
  locale: Language;
  weekStartsOn: 0 | 1;
  maxEventsPerDay: number;
  multiDayEventStyle: MultiDayEventStyle;
  calendars: CalendarSource[];
};

export const defaultSettings: DisplaySettings = {
  theme: "dark",
  calendarView: "month",
  locale: "en",
  weekStartsOn: 1,
  maxEventsPerDay: 2,
  multiDayEventStyle: "inline",
  calendars: [
    {
      id: "family",
      name: "Family",
      type: "ical",
      url: "",
      visible: true
    },
    {
      id: "home",
      name: "Home",
      type: "ical",
      url: "",
      visible: true
    },
    {
      id: "school",
      name: "School",
      type: "ical",
      url: "",
      visible: true
    },
    {
      id: "travel",
      name: "Travel",
      type: "ical",
      url: "",
      visible: true
    }
  ]
};
