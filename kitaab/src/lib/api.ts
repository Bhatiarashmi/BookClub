import type { Book, Dish, Member, Month, Rsvp, Vote } from "@/types";

export interface ApiState {
  members: Member[];
  books: Book[];
  months: Month[];
  rsvps: Rsvp[];
  votes: Vote[];
  dishes: Dish[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    let message = "Request failed";
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export function getState(): Promise<ApiState> {
  return request("/state");
}

export function saveMember(input: {
  id: string;
  name: string;
  joined: number;
  library?: string;
}): Promise<unknown> {
  return request("/member", { method: "POST", body: JSON.stringify(input) });
}

export function deleteMember(id: string): Promise<unknown> {
  return request("/member", { method: "DELETE", body: JSON.stringify({ id }) });
}

export function saveLibrary(input: {
  id: string;
  library: string;
}): Promise<unknown> {
  return request("/library", { method: "POST", body: JSON.stringify(input) });
}

export function addBook(input: {
  id: string;
  title: string;
  author: string;
  added_by: string;
  at: number;
}): Promise<unknown> {
  return request("/books", { method: "POST", body: JSON.stringify(input) });
}

export function drawBook(month: string): Promise<unknown> {
  return request("/draw", { method: "POST", body: JSON.stringify({ month }) });
}

export function saveRsvp(input: {
  month: string;
  uid: string;
  status: string;
}): Promise<unknown> {
  return request("/rsvp", { method: "POST", body: JSON.stringify(input) });
}

export function saveVote(input: {
  month: string;
  uid: string;
  kind: string;
  choices?: string[];
  choice?: string;
}): Promise<unknown> {
  return request("/vote", { method: "POST", body: JSON.stringify(input) });
}

export function saveDish(input: {
  month: string;
  uid: string;
  text: string;
}): Promise<unknown> {
  return request("/dish", { method: "POST", body: JSON.stringify(input) });
}

export function saveWhen(input: {
  month: string;
  when_ts: string;
  place: string;
}): Promise<unknown> {
  return request("/when", { method: "POST", body: JSON.stringify(input) });
}
