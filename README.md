# Student Finance Tracker

A lightweight, privacy-first student budgeting app with bright, finance-themed colors.

## Features

- ✅ Log income and expenses with validation
- ✅ Categorize transactions (Food, Books, Transport, etc.)
- ✅ Case-insensitive search across descriptions and categories
- ✅ Sort by date, description, or amount (ascending/descending)
- ✅ Inline edit and delete transactions
- ✅ Dashboard with stats: total records, spending, top category
- ✅ 7-day trend chart with color-coded bars (green = income, red = expenses)
- ✅ Settings: currency management with exchange rates, spending cap alerts
- ✅ Import/Export JSON for data portability
- ✅ Load seed data for quick testing

## Validation Rules (Regex)

- **Description** (no leading/trailing spaces): `/^\S(?:.*\S)?$/`
  - Examples: ✅ "Lunch at cafeteria", ❌ " Lunch " (has spaces)
- **Amount** (currency format): `/^-?\d{1,7}(?:\.\d{1,2})?$/`
  - Examples: ✅ "12.50", ✅ "-45.75", ❌ "12.345" (too many decimals)
- **Date** (YYYY-MM-DD): `/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/`
  - Example: ✅ "2025-10-10"
- **Category**: `/^[A-Za-z]+(?:[ \-][A-Za-z]+)*$/`
  - Examples: ✅ "Food", ✅ "Student-Fees"
- **Advanced** (duplicate word detection): `/\b(\w+)\s+\1\b/i`
  - Matches repeated words like "coffee coffee"

## Accessibility & Keyboard Navigation

- Semantic HTML5 landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`
- Skip-to-content link for keyboard users
- Focus-visible styles for all interactive elements
- ARIA live regions for dynamic content (cap alerts, transaction updates)
- Full keyboard support: Tab, Enter, Escape
- Color contrast ratios meet WCAG AA standards

## Run / Test

1. **Local Development**:

   ```bash
   # Serve the folder with any static server
   python3 -m http.server 8000
   # Then open http://localhost:8000
   ```

2. **Manual Testing**:
   - Open `tests.html` for a quick test checklist
   - Click "Load Seed Data" to populate with 10 sample transactions

## Project Structure

```
formative_2/
├── index.html              # Main application
├── tests.html              # Manual test checklist
├── seed.json               # Sample data (10 transactions)
├── README.md               # This file
├── styles/
│   └── main.css           # Bright finance-themed styles
└── scripts/
    ├── storage.js         # LocalStorage wrapper
    ├── validators.js      # Regex validation rules
    ├── state.js          # State management & CRUD
    └── ui.js             # DOM manipulation & events
```

## Design Theme

**Bright Finance Colors**:

- 🟡 **Gold/Yellow** (Primary): Wealth, prosperity, success
- 🔴 **Bright Red** (Expenses): Spending alerts, negative amounts
- 🟢 **Electric Green** (Income): Growth, positive amounts

## Deployment:```https://kennygael.github.io/Alu_Summative/```
## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6 modules required (all evergreen browsers)
- CSS custom properties and backdrop-filter supported
