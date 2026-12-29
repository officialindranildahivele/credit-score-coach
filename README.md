# Credit Score Coach

A web app for people with a home loan. It shows what is pulling their credit score down,
what to fix first, and what a lower rate could save them.

**Live app:** [credit-score-coach.onrender.com](https://credit-score-coach.onrender.com). Press "Try the demo" to look around without signing up.

## What it does

1. **Report:** rates 5 things that affect a credit score, in simple words.
2. **Plan:** a short list of steps, the most useful one first.
3. **Savings:** what the home-loan EMI would be if the rate dropped a little.
4. **Progress:** finished steps, monthly scores and reminders.

It gives ratings and estimates. It never gives a credit score, and it never tells anyone to borrow more.
It does not ask for PAN, account numbers or documents.

## How it is built

React (Vite), Node.js with Express, and PostgreSQL. The rating rules and the loan maths are plain
functions with no database in them, so they are easy to test.

- [How the parts fit together](docs/ARCHITECTURE.md)
- [The API](docs/API.md)

## Run it on a laptop

You need Node.js 24 and PostgreSQL.

```
createdb credit_coach
cd server
npm install
cp .env.example .env        # then fill in the two settings
for f in migrations/*.sql; do psql credit_coach -f "$f"; done
npm run seed                # 40 made-up people for a demo
npm run dev
```

In a second terminal:

```
cd client
npm install
npm run dev
```

## Tests

`npm test` in `server` and in `client`. The rules have unit tests, and the API tests send real
requests with a mock database. GitHub Actions runs everything on every push, and Render only puts
a version online after the tests pass.

## What I would do next

- Keep the login in an httpOnly cookie instead of localStorage.
- Get real credit report data, with the user's consent, so nobody has to type it.
- Send the bill reminder as a message, so people see it without opening the app.

## How I used AI

An AI assistant helped me plan this project and wrote much of the code and the tests.
I wrote some of the functions myself, for example `emi`, `rateMix`, `countDone`, `daysUntilDue`,
`countWeakFactors` and `checkPassword`.
