"use server";

export async function getGoogleEvents() {
  const calendarId = process.env.GOOGLE_PUBLIC_CALENDAR_ID;
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!calendarId || !apiKey) throw new Error("Please check the environments for google calendar");

  const baseUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;

  const allEvents = [];
  let nextPageToken;

  do {
    const url: string =
      `${baseUrl}?key=${apiKey}&singleEvents=true&orderBy=startTime&maxResults=2500&timeMin=${new Date().toISOString()}` +
      (nextPageToken ? `&pageToken=${nextPageToken}` : "");

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch Google Calendar events: ${await res.text()}`);
    }

    const data = await res.json();

    allEvents.push(...(data.items ?? []));
    nextPageToken = data.nextPageToken;
  } while (nextPageToken);

  return allEvents.map((event) => {
    const isAllDay = Boolean(event.start?.date);
    const start = new Date(event.start?.dateTime || event.start?.date);
    const end = new Date(event.end?.dateTime || event.end?.date);
    if (isAllDay) end.setDate(end.getDate() - 1);

    const randomColorId = String(Math.floor(Math.random() * 11) + 1);

    return {
      id: event.id ?? "no-id",
      title: event.summary ?? "Untitled Event",
      start,
      end,
      color: String(event.colorId ?? randomColorId),
    };
  });
}

export async function getTodayEvents() {
  const calendarId = process.env.GOOGLE_PUBLIC_CALENDAR_ID!;
  const apiKey = process.env.GOOGLE_API_KEY!;

  const baseUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
    calendarId
  )}/events`;

  let allEvents: any[] = [];
  let nextPageToken: string | undefined = undefined; 

  // Get today's date events
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
  const timeMin = startOfDay.toISOString();
  const timeMax = endOfDay.toISOString();

  // If wanted to fetch all events simply remove line 28 and 29 
  while (true) {
    const url: string =
      `${baseUrl}?key=${apiKey}` +
      `&singleEvents=true` +
      `&orderBy=startTime` +
      `&maxResults=2500` +
      `&timeMin=${encodeURIComponent(timeMin)}` +
      `&timeMax=${encodeURIComponent(timeMax)}` +
      (nextPageToken ? `&pageToken=${nextPageToken}` : "");

    const res: Response = await fetch(url);
    if (!res.ok) {
      console.error("Failed to fetch Google Calendar events:", await res.text());
      break;
    }

    const data: any = await res.json();
  
    allEvents.push(...(data.items ?? []));
    if (!data.nextPageToken) break; 

    nextPageToken = data.nextPageToken;
  }

  return allEvents.map((event: any) => {
    const isAllDay = Boolean(event.start?.date);
    const start = new Date(event.start?.dateTime || event.start?.date);
    const end = new Date(event.end?.dateTime || event.end?.date);

    if (isAllDay) end.setDate(end.getDate() - 1);

    const randomColorId = String(Math.floor(Math.random() * 11) + 1);

    return {
      id: event.id ?? "no-id",
      title: event.summary ?? "Untitled Event",
      start,
      end,
      color: String(event.colorId || randomColorId),
    };
  });
}

