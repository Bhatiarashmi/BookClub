# Kitaab

A book club app for a group of friends: a monthly letter (book, host,
date/time/place), a shared book pile with a random draw and host rotation,
RSVPs, genre and date votes, what everyone is bringing, private notes, library
links, and add-to-calendar buttons.

Styled like a cream paper letter with serif type, with automatic light/dark
mode.

## Stack

- **Next.js** (App Router) + **React** + **TypeScript**
- **Supabase** for the database and email-link ("magic link") login
- Private notes are readable only by their author via row-level security

## Getting started

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a project.
2. In the SQL editor, run everything in [`supabase/schema.sql`](supabase/schema.sql).
   This creates the tables and row-level security policies.
3. Under **Authentication → Sign In / Up → Email**, make sure **Email OTP**
   (magic link) is enabled.
4. From **Project Settings → API**, copy the project URL and the anon key.

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

### 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Deploy

This is a standard Next.js app, so it deploys to Vercel in a few clicks:

1. Push this folder to GitHub.
2. In Vercel, **New Project → Import** the repository.
3. Set **Root Directory** to `kitaab` (if the repo is `BookClub/kitaab`).
4. Add the two `NEXT_PUBLIC_*` environment variables.
5. Deploy, then add your deployed URL to Supabase under
   **Authentication → URL Configuration → Site URL** (and add it to the
   redirect allow list) so magic links return to your site.

## Data model

| Table     | Purpose                                              | Notes                          |
| --------- | ---------------------------------------------------- | ------------------------------ |
| `members` | One row per signed-in user                           | id = auth user id              |
| `books`   | The shared book pile                                 | anyone can add                 |
| `months`  | The monthly letter (book, host, date/time/place)     | id = `YYYY-MM`                 |
| `rsvps`   | Who is coming / can't make it                        | id = `{month}_{uid}`           |
| `votes`   | Genre (multi-select) and date (single-select) polls  | id = `{month}_{kind}_{uid}`    |
| `dishes`  | What everyone is bringing                            | id = `{month}_{uid}`           |
| `notes`   | Private reading notes                                | only the author can read/write |

## Reference

[`reference/kitaab.html`](reference/kitaab.html) is the original single-file
prototype that this app was rebuilt from. It is kept here as the design and
feature reference.
