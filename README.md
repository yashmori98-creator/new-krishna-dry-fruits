# New Krishna Dry Fruits and More
Static site (HTML, CSS, JS) with a Supabase-backed admin panel.
1. Create a new Supabase project; run `supabase/schema.sql` in SQL Editor.
2. Authentication: add your user, disable sign-ups, then run the last SQL line with your email.
3. Put Project URL and anon key in `supabase-config.js` (never the service_role key).
4. Run locally: `python -m http.server 8000`, open `/admin.html`.
5. Git: `git init && git add . && git commit -m "Initial"`, then push to a NEW repository.
6. Deploy as a static site (publish directory `.`).
