# Credit Score Coach – API contract

Base URL: http://localhost:4000/api on a laptop, or /api on the live address
Auth: send `Authorization: Bearer <token>` on every route marked 🔒.
Errors: `{ "error": "message" }` with 400 (bad input), 401 (not logged in), 404 (not found), 500 (server error).

## Auth
POST /auth/register
  body: { "name": "Priya", "email": "priya@example.com", "password": "secret123" }
  201 → { "id": 1, "name": "Priya", "email": "priya@example.com" }
  400 → missing fields, invalid email, email already used, or a password that is too short, too long or too common

POST /auth/login
  body: { "email": "priya@example.com", "password": "secret123" }
  200 → { "token": "<JWT>" }
  401 → wrong email or password

POST /auth/demo   (no body, no login)
  201 → { "token": "<JWT>" } for a new made-up account, already filled in. Each visitor gets their own copy.

## Credit profile 🔒
GET /profile
  200 → { "cardLimit": 200000, "cardBalance": 160000, "latePayments12m": 1,
          "applications6m": 2, "oldestAccountYears": 6, "billDueDay": 18,
          "hasCreditCard": true, "hasHomeLoan": true, "hasOtherLoan": false }
  404 → no profile yet

PUT /profile
  body: same fields as above
  200 → saved profile
  400 → invalid values (for example, negative numbers, or a bill date that is not from 1 to 31)

## Home loan 🔒
GET /home-loan
  200 → { "outstanding": 4000000, "annualRate": 9, "yearsLeft": 15 }
  404 → no home loan saved yet

PUT /home-loan
  body: { "outstanding": 4000000, "annualRate": 9, "yearsLeft": 15 }
  200 → saved home loan
  400 → amount not above 0, rate not between 1 and 30, or years not between 1 and 40

## Report 🔒
GET /report
  200 → { "factors": [
            { "name": "Payment history", "rating": "needs_work", "reason": "1 late payment in the last 12 months. ..." },
            { "name": "Credit usage", "rating": "needs_work", "reason": "You use 80% of your card limit. ..." },
            { "name": "Length of history", "rating": "good", "reason": "Your oldest account is 6 years old." },
            { "name": "Recent applications", "rating": "okay", "reason": "2 loan or card applications in the last 6 months. ..." },
            { "name": "Credit mix", "rating": "good", "reason": "You have 2 types of credit." } ],
          "reminders": [ { "type": "bill", "text": "Your card bill is due in 3 days. ..." },
                         { "type": "checkin", "text": "You have not added this month’s score yet." } ] }
  rating is one of: good, okay, needs_work, not_rated (not enough information)
  404 → the user has not filled in a credit profile yet

## Actions 🔒
GET /actions
  200 → [ { "code": "SET_AUTOPAY", "title": "Set up autopay for every EMI and card bill",
            "detail": "...", "impact": "high", "effort": "easy", "status": "todo" } ]
  Worked out from the profile each time, ranked by impact, then by effort.
  404 → the user has not filled in a credit profile yet

PATCH /actions/:code
  body: { "status": "done" }   (or "todo" to undo)
  200 → updated action
  400 → status is not "todo" or "done"
  404 → that action is not in this user's plan

## Savings 🔒
GET /savings
  200 → { "isEstimate": true,
          "assumes": ["The same number of years left", "The rate does not change again", "No switching or processing fees"],
          "currentRate": 9, "currentEmi": 40571,
          "scenarios": [
            { "newRate": 8.75, "newEmi": 39978, "monthlySaving": 593, "totalSaving": 106689 },
            { "newRate": 8.5, "newEmi": 39390, "monthlySaving": 1181, "totalSaving": 212595 } ] }
  404 → no home loan saved yet

## Progress 🔒
GET /progress
  200 → { "plan": [ ... same as GET /actions ... ],
          "finished": [ { "code": "SET_AUTOPAY", "title": "Set up autopay for every EMI and card bill",
                          "completedOn": "2026-12-26" } ],
          "checkins": [ { "score": 712, "checkedOn": "2026-10-05", "isThisMonth": false } ],
          "scoreChange": 18,
          "checkinDue": true }
  finished keeps every finished step, even after it leaves the plan.
  scoreChange is null until there are 2 check-ins.
  404 → the user has not filled in a credit profile yet

## Score check-ins 🔒
GET /checkins   200 → same list as "checkins" above, oldest first
POST /checkins  body: { "score": 712 }
  One a month: sending it again in the same month replaces it. The server sets the date.
  201 → saved
  400 → score is not a whole number from 300 to 900

## Events 🔒
POST /events   body: { "name": "expert_clicked" }
  202 → counted
  400 → any other name
  The server records the rest itself: signed_up, profile_saved, report_viewed, step_done, estimate_viewed, score_added.
  An event is only who, what and when. It never holds amounts, scores or emails.

## Account 🔒
DELETE /me   body: { "password": "..." }
  200 → the account and everything that belongs to it is deleted
  403 → the password is not correct

## Limits
  10 wrong logins in 15 minutes, 20 new accounts an hour, 30 demos an hour and 500 requests in 15 minutes, per IP address → 429
  A request body over 10 KB → 413

## Health
GET /health     200 → { "ok": true, "db": "connected", "timeZone": "Asia/Kolkata" }
                500 → the database cannot be reached
