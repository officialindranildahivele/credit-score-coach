# Architecture

React app (Vite)  --HTTPS + JWT-->  Express API (Node.js)  --SQL-->  PostgreSQL
  screens, forms                     auth, validation,               users, credit_profiles,
                                     factor rules, EMI maths         home_loans, actions,
                                                                     score_checkins, events

Usage tracking: the API writes who, what and when to the events table. Never amounts,
scores or emails. Next step: send the same events to PostHog, so anyone can build funnels
without SQL.

Deployment: Render (static site + web service + PostgreSQL)

Privacy: no PAN, account numbers or full reports stored; bcrypt passwords;
CORS limited to the frontend; secrets in environment variables.
## Insights and demo data

- `npm run insights` (in `server`) shows where people stop, how many finish a step each month,
  and which factors need work most often. It reuses the same rating rules as the app, so the two
  can never disagree.
- `npm run seed` adds 40 made-up people for demos. Their emails end in `@demo.example`, and the
  insights never count them together with real people. `npm run seed -- --remove` deletes them.
