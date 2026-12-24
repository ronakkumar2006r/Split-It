# Split-It

Split-It is a beginner-friendly Splitwise clone web app. It helps friends split shared expenses and see who owes whom.

## Features

- Add people (friends, roommates, trip group members)
- Add expenses with title, amount, who paid, and who to split between
- Automatic balance calculation — who gets money back and who owes money
- Suggested payments to settle up with the fewest payments
- Delete expenses
- Demo data button for a quick example
- Dark mode / light mode toggle (remembers your choice)
- Data is saved in the browser using `localStorage`

## Tech used

- HTML — page structure (`index.html`)
- CSS — design, light theme and dark theme (`style.css`)
- JavaScript — app logic and balance calculation (`script.js`)

## How to run

1. Download and unzip the project folder.
2. Open `index.html` in any browser (Chrome, Edge, etc.).
3. Click **Try demo data** to see an example, or add your own people and expenses.

No installation or server is needed.

## How the split logic works

For each expense:

1. The person who paid is credited the full amount.
2. Every person in the split is debited an equal share (`amount ÷ number of people`).
3. A positive final balance means the person should get money back.
4. A negative final balance means the person owes money.
5. Suggested payments match people who owe money with people who should receive money.

Example: Dinner costs ₹1,200, paid by You, split between 4 people.
Each share is ₹300. You get back ₹900 (₹300 from each of the other 3 people).

## Resume bullet points

- Built Split-It, a Splitwise-style expense-splitting web app using HTML, CSS, and JavaScript.
- Implemented equal bill splitting, automatic balance calculation, and settle-up payment suggestions.
- Added dark mode with theme persistence and browser storage using `localStorage`.
- Designed a responsive interface that works on mobile and desktop.

## Future improvements

- Groups (trip, home, couple)
- Unequal splits (exact amounts and percentages)
- User login and cloud database
- Payment reminders

---

Project by Ronak Kumar, BCA student at DIT University, Dehradun.
