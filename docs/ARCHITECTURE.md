# Architecture

React app (Vite)  --HTTPS + JWT-->  Express API (Node.js)  --SQL-->  PostgreSQL
  screens, forms                     auth, validation,               users, credit_profiles,
                                     factor rules, EMI maths         home_loans, actions,
                                                                     score_checkins, events

Usage tracking: the API writes who, what and when to the events table. Never amounts,
scores or emails. Next step: send the same events to PostHog, so anyone can build funnels
without SQL.

Deployment: one web service on Render sends both the React pages and the API, so there is one
address. The database is PostgreSQL on Neon. `render.yaml` holds the settings, but no secrets.
A push goes live only after all the tests on GitHub pass.

Privacy: no PAN, account numbers or full reports stored; bcrypt passwords;
no other website can call the API; secrets in environment variables.

## Insights and demo data

- `npm run insights` (in `server`) shows where people stop, how many finish a step each month,
  and which factors need work most often. It reuses the same rating rules as the app, so the two
  can never disagree.
- `npm run seed` adds 40 made-up people for demos. Their emails end in `@demo.example`, and the
  insights never count them together with real people. `npm run seed -- --remove` deletes them.
- "Try the demo" gives each visitor their own copy of Priya, a made-up person. Those accounts end in
  `@visitor.example`, and `npm run insights -- --visitors` shows how far they got.
- Making a demo account takes 5 inserts in one transaction. If one fails, all of them are undone.
