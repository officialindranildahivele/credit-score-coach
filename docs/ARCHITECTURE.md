# Architecture

React app (Vite)  --HTTPS + JWT-->  Express API (Node.js)  --SQL-->  PostgreSQL
  screens, forms                     auth, validation,               users, credit_profiles,
                                     factor rules, EMI maths         home_loans, actions,
                                                                     score_checkins
React app --events (no personal data)--> PostHog

Deployment: Render (static site + web service + PostgreSQL)

Privacy: no PAN, account numbers or full reports stored; bcrypt passwords;
CORS limited to the frontend; secrets in environment variables.