# Rule-based content filter

A small web app. You define rules (a keyword, how to match it, and what to do with it), paste some text, and the app marks the words that match. Rules are stored in MySQL, so they are kept between runs.

It uses React and Vite for the UI, Express for the API, and MySQL for the rules.

**[Read the code walkthrough](https://claude.ai/artifact/GiwYy4iUmAEfdvNhkNPnND)** for a live demo, a diagram, and the code explained step by step.

## How it works

This is what happens when you press **Process Text**:

1. `src/TextProcessor.jsx` sends your text to `POST /api/process`, using the helper in `src/api.js`.
2. Vite passes the request to the Express server.
3. `server/index.js` loads the enabled rules from MySQL.
4. `server/processText.js` splits the text into words and finds the rules that match each word.
5. The server sends back a list of pieces. Each piece is a bit of text with the rules that matched it.
6. `src/MarkedText.jsx` draws the pieces, with a colour or a tag on every match.

| File | Job |
| --- | --- |
| `server/db.js` | Connects to MySQL and creates the `rules` table |
| `server/index.js` | Checks incoming rules and defines the API endpoints |
| `server/processText.js` | Decides which rules match which words |
| `src/App.jsx` | Shows the two tabs and keeps the text they share |
| `src/RuleManager.jsx` | Loads, saves, toggles and deletes rules |
| `src/RuleTable.jsx`, `src/RuleForm.jsx`, `src/RulePreview.jsx` | The rule table, the add and edit form, and the preview inside it |
| `src/TextProcessor.jsx` | The text box, the button and the output |
| `src/RuleTester.jsx` | The Test Rules tab |
| `src/MarkedText.jsx` | Draws marked text for the output, the preview and the Test Rules tab |

## Requirements

- Node 24 or newer
- MySQL, either in Docker or already installed on your computer

## Run it

Clone the repository, copy `.env.example` to `.env`, then start MySQL and the app.

```
git clone https://github.com/robnikolla/rule-based-content-filter.git
cd rule-based-content-filter
cp .env.example .env
npm install
npm run db
npm run dev
```

Open http://localhost:5173. The API runs on port 3001 and Vite proxies `/api` to it. The app creates the `rules` table on first start.

`npm run db` starts MySQL in Docker. To stop it, run `docker compose down`. Your rules are kept. To delete them too, run `docker compose down -v`.

If the app stops with `connect ECONNREFUSED`, MySQL is not running. Run `npm run db` and try again.

### Use your own MySQL

Skip `npm run db`. Create the database, then put your own host, port, user and password in `.env`. MySQL usually listens on port 3306.

```sql
CREATE DATABASE content_filter;
```

## Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/rules` | List all rules, highest priority first |
| POST | `/api/rules` | Create a rule, returns `{ id }` |
| PUT | `/api/rules/:id` | Replace a rule, returns `{ id }`, or 404 if it does not exist |
| DELETE | `/api/rules/:id` | Delete a rule, returns `{ id }` |
| PUT | `/api/groups/:name` | Send `{ enabled }` to switch every rule in a group on or off, returns `{ name }` |
| POST | `/api/process` | Send `{ text }`, get back the text split into pieces, each with the rules that matched it |
| POST | `/api/test` | Send `{ text, rule }`, get the same pieces for that one rule. Nothing is saved and `enabled` is ignored |

Invalid rules get a 400 response with `{ error }`.

## Rules table

| Field | Description |
| --- | --- |
| `id` | Primary key |
| `keyword` | One word of letters and digits |
| `matchType` | `contains`, `startsWith` or `exact` |
| `actionType` | `highlight` or `tooltip` |
| `value` | The colour as `#rrggbb` for highlight, or the label text for tooltip |
| `priority` | Whole number, higher wins |
| `enabled` | 1 or 0, disabled rules are kept but not applied |
| `groupName` | Required, case sensitive, saved without leading or trailing spaces. The form starts with `General` |

## How matching works

The text is split into words and the characters between them. Each word is compared with each enabled rule, ignoring case. The whole word is marked, even when the keyword is only part of it. For example, the rule `contains "port"` marks all of `airport`.

A word can match several rules. The highlight rule with the highest priority sets the colour, and every tooltip rule adds its label after the word.

Each different word is checked against the rules once, even when the text repeats it many times.

## Groups

The table shows rules under their group name. The checkbox on a group row switches every rule in that group on or off.

## Preview and the Test Rules tab

The rule form shows a preview that updates as you type. It sends the unsaved rule to `/api/test` and marks your sample text. Until the rule is valid, it shows a hint instead.

The Test Rules tab runs one saved rule, enabled or not, against a text and shows the match count. The text is shared with the Content Filter tab, so it stays when you switch.

## Text limit

The API accepts request bodies up to 1 MB. A larger text gets a 413 response with `{ error }`.
