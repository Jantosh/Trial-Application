# Trial Application Intake App

This project is a web app based on the provided Trial Application intake form. It stores submissions in a SQLite database and includes a dashboard with Excel export support.

## Setup

1. Open the project folder in your terminal.
2. Run `npm install`.
3. Start the app with `npm start`.
4. Open `http://localhost:3000` in your browser.

## Features

- Multi-step intake form based on the provided HTML.
- Phone number gate to resume or update an existing submission.
- Agent dashboard at `http://localhost:3000/#agent`.
- Stores all records in `data/submissions.db`.
- Export all submissions as Excel from the dashboard.
