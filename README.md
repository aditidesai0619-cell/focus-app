# 📒 focus app

a cozy personal productivity workspace — tasks, notes, and schedule in one place.

## tech stack

- React + Vite
- Supabase (PostgreSQL)
- Inline styles, no CSS framework
- Fonts: Playfair Display, Courier Prime, Nunito

## features

- create tasks with due dates, tags, and colors
- notes in a colorful card grid
- schedule view — today, this week, this month, overdue
- mini calendar on dashboard with event/task dots
- all data saved to Supabase

## setup

1. clone the repo and run `npm install`
2. create a project at supabase.com
3. create `src/supabase.js`:

```js
import { createClient } from '@supabase/supabase-js'
export const supabase = createClient('YOUR_URL', 'YOUR_ANON_KEY')
```

4. create tables: `tasks`, `notes`, `events` (see column details in the code)
5. run `npm run dev`

## deploy

push to GitHub, done.

---

