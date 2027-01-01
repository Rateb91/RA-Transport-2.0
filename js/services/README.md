# Data and authentication services

This directory is the shared boundary between UI modules and Supabase.

- `supabase-client.js` owns the browser client and authentication calls.
- `data-access.js` provides explicit CRUD helpers and paginated reads.
- Requests use the public publishable key and the signed-in user's session.
- Row Level Security remains authoritative. Never put a service-role key in browser code.
- Feature modules must not write production data to localStorage as a fallback.
- Do not change database tables, columns, policies, or existing records during client-side extraction.

Migration rule: move one feature at a time from the legacy runtime, preserve table names and business rules, compare reads and writes with the legacy application, then switch its navigation route.
