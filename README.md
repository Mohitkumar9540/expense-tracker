# Expense Tracker

A simple React app to track income and expenses. All data is saved in your browser (localStorage), so no backend or account is needed.

## Features

- Add income and expense transactions with title, amount, category and date
- Balance, total income and total expenses at a glance
- Spending-by-category bar chart
- Filter by month and by type (income or expense)
- Delete transactions
- Export the filtered list to CSV
- Responsive layout for phone and desktop

## Tech stack

- React 18
- Vite 5
- Plain CSS

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  App.jsx      # all components and logic
  main.jsx     # entry point
  styles.css   # styles
```

## Live demo

Add your deployed link here after deploying (for example on Vercel).
