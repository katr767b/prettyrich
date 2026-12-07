# PRETTY RICH™ — first web-app MVP

A client-side budgeting web app prototype built with plain HTML, CSS and JavaScript for the Web Development 1 exam brief (Budgetmanager / Opgave 3).

## Run it

1. Extract the project folder.
2. Open `index.html` in a modern browser.
3. Data is saved in that browser using `localStorage`.

No build step or third-party JavaScript library is required. The Google Fonts import is optional; the interface has system-font fallbacks.

## Included in this MVP

- Add income and expense transactions.
- Mark transactions as actual or planned.
- Store past and future dates.
- Built-in and user-defined income/expense categories.
- Recurring income and expenses (weekly, monthly, yearly).
- Log a recurring item as an actual transaction and advance its next date.
- Monthly dashboard with actual income, actual expenses, planned expenses and net balance.
- Spending-by-category bar chart.
- Monthly forecast using transactions and recurring items due that month, with an overspending warning.
- Birkin Fund savings-goal progress card.
- Search and filter receipts; delete entries.
- CSV export.
- Responsive desktop/mobile layout.
- Randomized opening quote from a pool of 20 short, source-linked celebrity quotes. Each quote attribution links to the source used to verify it.
- Hot-pink custom pointer with a silver/chrome star cursor trail and a denser blinking rhinestone effect on desktop pointers.
- Visible layered pink-and-white hover glow for buttons; reduced-motion settings are respected. Header wordmark reads “The Official Headquarters of Pretty Rich”, with pink P/R initials and white remaining letters.

## Important scope note

This version is a front-end prototype. Data is stored locally in the browser, not in a server-side database, and there is no authentication or multi-device sync. Those can be considered separately if the instructor expects server persistence. The financial calculations are deliberately kept separate from the visual theme as far as practical. The quote rotation uses short quotations linked to their source pages. The line “That’s hot” is credited to Paris Hilton as the person who popularized it, while noting that she said the phrase originated with her sister Nicky. Motion effects are disabled or softened when the device requests reduced motion.

## Demo data

The first launch starts with clearly illustrative sample transactions and recurring items so the dashboard is not empty. They are not real user data. You can delete them individually or clear this browser's app storage to start fresh (DevTools → Application/Storage → Local Storage → delete `prettyRichApp_v1`).

## Suggested next development steps

1. Validate expected scope with the lecturer (especially persistence / server requirements).
2. Add edit-transaction support and stronger date/category validation.
3. Add a dedicated report view and budget-planning controls if time permits.
4. Test calculations with boundary cases (month changes, leap years, month-end recurring dates, negative forecast).
5. Document design decisions and test cases in the exam report.
