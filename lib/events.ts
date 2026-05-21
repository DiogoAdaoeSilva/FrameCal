export type CalendarEvent = {
  id: string;
  calendarId: string;
  calendarName: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  location?: string;
  description?: string;
  color?: string;
};

export const mockEvents: CalendarEvent[] = [
  {
    id: "school-dropoff-2026-05-04",
    calendarId: "family",
    calendarName: "Family",
    title: "School drop-off",
    start: "2026-05-04T08:15:00+02:00",
    end: "2026-05-04T08:45:00+02:00",
    allDay: false
  },
  {
    id: "dentist-2026-05-05",
    calendarId: "family",
    calendarName: "Family",
    title: "Dentist",
    start: "2026-05-05T16:30:00+02:00",
    end: "2026-05-05T17:15:00+02:00",
    allDay: false
  },
  {
    id: "market-2026-05-09",
    calendarId: "home",
    calendarName: "Home",
    title: "Market",
    start: "2026-05-09T10:00:00+02:00",
    end: "2026-05-09T11:00:00+02:00",
    allDay: false
  },
  {
    id: "grandparents-2026-05-10",
    calendarId: "family",
    calendarName: "Family",
    title: "Lunch with grandparents",
    start: "2026-05-10T13:00:00+02:00",
    end: "2026-05-10T15:00:00+02:00",
    allDay: false
  },
  {
    id: "reading-week-2026-05-12",
    calendarId: "school",
    calendarName: "School",
    title: "Reading week",
    start: "2026-05-12",
    end: "2026-05-16",
    allDay: true
  },
  {
    id: "piano-2026-05-13",
    calendarId: "family",
    calendarName: "Family",
    title: "Piano lesson",
    start: "2026-05-13T17:00:00+02:00",
    end: "2026-05-13T17:45:00+02:00",
    allDay: false
  },
  {
    id: "dinner-2026-05-14",
    calendarId: "home",
    calendarName: "Home",
    title: "Dinner with Ana",
    start: "2026-05-14T19:30:00+02:00",
    end: "2026-05-14T21:30:00+02:00",
    allDay: false
  },
  {
    id: "frame-service-2026-05-18",
    calendarId: "home",
    calendarName: "Home",
    title: "Frame delivery window",
    start: "2026-05-18T11:00:00+02:00",
    end: "2026-05-18T13:00:00+02:00",
    allDay: false
  },
  {
    id: "school-show-2026-05-21",
    calendarId: "school",
    calendarName: "School",
    title: "School show",
    start: "2026-05-21T18:00:00+02:00",
    end: "2026-05-21T19:30:00+02:00",
    allDay: false
  },
  {
    id: "pay-bills-2026-05-21",
    calendarId: "home",
    calendarName: "Home",
    title: "House bills",
    start: "2026-05-21",
    end: "2026-05-22",
    allDay: true
  },
  {
    id: "coffee-2026-05-21",
    calendarId: "family",
    calendarName: "Family",
    title: "Coffee with Marco",
    start: "2026-05-21T09:30:00+02:00",
    end: "2026-05-21T10:15:00+02:00",
    allDay: false
  },
  {
    id: "football-2026-05-23",
    calendarId: "family",
    calendarName: "Family",
    title: "Football",
    start: "2026-05-23T15:00:00+02:00",
    end: "2026-05-23T16:30:00+02:00",
    allDay: false
  },
  {
    id: "quiet-morning-2026-05-24",
    calendarId: "home",
    calendarName: "Home",
    title: "Quiet morning",
    start: "2026-05-24",
    end: "2026-05-25",
    allDay: true
  },
  {
    id: "birthday-2026-05-28",
    calendarId: "family",
    calendarName: "Family",
    title: "Lucia birthday",
    start: "2026-05-28",
    end: "2026-05-29",
    allDay: true
  },
  {
    id: "train-2026-05-29",
    calendarId: "travel",
    calendarName: "Travel",
    title: "Train to Milan",
    start: "2026-05-29T07:45:00+02:00",
    end: "2026-05-29T10:20:00+02:00",
    allDay: false
  }
];
