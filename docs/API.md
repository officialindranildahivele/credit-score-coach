# Credit Score Coach – API contract

Base URL: http://localhost:4000/api
Auth: send `Authorization: Bearer <token>` on every route marked 🔒.
Errors: `{ "error": "message" }` with 400 (bad input), 401 (not logged in), 404 (not found), 500 (server error).

## Auth
POST /auth/register
  body: { "name": "Priya", "email": "priya@example.com", "password": "secret123" }
  201 → { "id": 1, "name": "Priya", "email": "priya@example.com" }
  400 → missing fields, invalid email, password under 8 characters, email already used

POST /auth/login
  body: { "email": "priya@example.com", "password": "secret123" }
  200 → { "token": "<JWT>" }
  401 → wrong email or password

## Credit profile 🔒
GET /profile
  200 → { "cardLimit": 200000, "cardBalance": 160000, "latePayments12m": 1,
          "applications6m": 2, "oldestAccountYears": 6,
          "hasCreditCard": true, "hasHomeLoan": true, "hasOtherLoan": false }
  404 → no profile yet

PUT /profile
  body: same fields as above
  200 → saved profile
  400 → invalid values (for example, negative numbers)

## Home loan 🔒
PUT /home-loan
  body: { "outstanding": 4000000, "annualRate": 9.0, "yearsLeft": 15 }
  200 → saved home loan

## Report 🔒
GET /report
  200 → { "factors": [
            { "name": "Payment history", "rating": "needs_work", "reason": "1 late payment in the last 12 months. ..." },
            { "name": "Credit usage", "rating": "needs_work", "reason": "You use 80% of your card limit. ..." },
            { "name": "Length of history", "rating": "good", "reason": "Your oldest account is 6 years old." },
            { "name": "Recent applications", "rating": "okay", "reason": "2 loan or card applications in the last 6 months. ..." },
            { "name": "Credit mix", "rating": "good", "reason": "You have 2 types of credit." } ] }
  rating is one of: good, okay, needs_work, not_rated (not enough information)
  404 → the user has not filled in a credit profile yet

## Actions 🔒
GET /actions
  200 → [ { "id": 1, "title": "Set up autopay on all EMIs and cards", "impact": "high", "status": "todo" } ]

PATCH /actions/:id
  body: { "status": "done" }
  200 → updated action
  404 → action not found, or it belongs to another user

## Savings 🔒
GET /savings
  200 → { "currentRate": 9.0, "betterRate": 8.5, "currentEmi": 40571,
          "betterEmi": 39390, "totalSaving": 212580, "isEstimate": true }

## Score check-ins 🔒
GET /checkins   200 → [ { "score": 712, "checkedOn": "2026-12-01" } ]
POST /checkins  body: { "score": 712, "checkedOn": "2026-12-01" }
  201 → created
  400 → score not between 300 and 900

## Health
GET /health     200 → { "ok": true, "db": "connected" }