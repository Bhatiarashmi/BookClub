export type RsvpStatus = "in" | "out";
export type VoteKind = "topic" | "date";

export interface Member {
  id: string;
  name: string;
  joined: number | null;
  library: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  added_by: string | null;
  at: number;
}

export interface Month {
  id: string;
  title: string | null;
  author: string | null;
  book_id: string | null;
  host: string | null;
  when_ts: string | null;
  place: string | null;
  drawn_at: number | null;
}

export interface Rsvp {
  id: string;
  month: string;
  uid: string;
  status: RsvpStatus;
}

export interface Vote {
  id: string;
  month: string;
  uid: string;
  kind: VoteKind;
  choices: string[] | null;
  choice: string | null;
}

export interface Dish {
  id: string;
  month: string;
  uid: string;
  text: string;
}

export interface Note {
  id: string;
  uid: string;
  text: string;
  at: number | null;
}
