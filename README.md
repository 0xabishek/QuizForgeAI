# QuizForgeAI

A responsive AI-powered MCQ generator built with **HTML, CSS, and vanilla JavaScript**, using the Google Gemini REST API. Designed to deploy as a static site on GitHub Pages.

## Features

- Generate 5, 10, 15, or 20 multiple-choice questions from a topic or pasted study notes.
- Choose difficulty and target audience.
- One-question-at-a-time quiz flow with progress tracking.
- Instant answer feedback and explanations.
- Score summary, answer review, retry, JSON export, and print / Save as PDF.
- Responsive dark dashboard UI.
- No build tools, framework, or backend required for the direct-API version.

## Important API-key warning

This version uses **direct browser-to-Gemini API calls**, as selected for this project. That means the API key is visible to the browser while the app is in use and can be inspected by users through developer tools/network requests. The key is stored in `sessionStorage`, not in the repository, but session storage does **not** make a browser key secret.

**Do not use a personal, unrestricted, or billing-sensitive API key on a public website.** For a public production deployment, use a backend proxy (for example, a Cloudflare Worker) and store the Gemini key as a server-side secret. GitHub Pages itself is static hosting and cannot keep secrets.

Google also advises against exposing API keys in client-side applications:
https://ai.google.dev/gemini-api/docs/api-key

## 1. Get a Gemini API key

1. Open [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Create or select a project and create an API key.
3. Keep the key private. Do not paste it into `app.js`, `index.html`, `config.js`, or any committed file.

Gemini API usage, availability, quotas, and pricing are controlled by Google and may change:
https://ai.google.dev/gemini-api/docs

## 2. Run locally

You can open `index.html` directly in a modern browser. If your browser blocks local-file requests, use a simple local static server.

With Python installed:

```bash
cd QuizForgeAI
python -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

Click the gear icon in the top-right corner, paste your Gemini API key, confirm the model ID, and save. The default model ID is `gemini-2.5-flash`; change it in Settings if your account uses a different supported model.

## 3. Deploy to GitHub Pages (free for public repositories)

1. Create a new public repository named `QuizForgeAI` on GitHub.
2. Upload `index.html`, `quiz.html`, `result.html`, `styles.css`, `app.js`, `README.md`, and `.gitignore` to the repository root.
3. Open the repository's **Settings** tab.
4. Select **Pages** in the left sidebar.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch **main** and folder **/(root)**, then click **Save**.
7. Wait for the deployment to finish. Your project site URL will look like:

   `https://YOUR-GITHUB-USERNAME.github.io/QuizForgeAI/`

GitHub's official guide: https://docs.github.com/en/pages/getting-started-with-github-pages

## 4. Use the app

1. Visit the deployed website (`index.html` is the setup page).
2. Select the gear icon and enter your Gemini API key.
3. Enter a topic or paste study notes.
4. Choose question count, difficulty, and audience.
5. Select **Generate my quiz**.
6. Answer each question, read the explanation, and view your score.
7. Export your quiz as JSON or print/save the results as PDF.

## Troubleshooting

- **401 / 403:** Check the API key, project, API access, and restrictions.
- **404 model not found:** Check the model ID in Settings and confirm it is available to your API key.
- **429:** You may have reached a rate or quota limit. Review your Google AI Studio / Gemini API usage and quota.
- **Failed to fetch / CORS:** Confirm that the API endpoint is reachable and that your browser/network is not blocking Google API requests.
- **No questions returned:** Try a shorter, more specific topic or smaller pasted notes.

## Project structure

```text
QuizForgeAI/
├── index.html       # Quiz setup page
├── quiz.html        # Question-by-question quiz page
├── result.html      # Final score and answer review page
├── styles.css
├── app.js
├── README.md
└── .gitignore
```

## Production recommendation

For a public-facing app, switch to a server-side proxy. The browser should call your proxy endpoint; the proxy should read the Gemini key from a server-side secret and forward the request to Gemini. Never put the Gemini secret in GitHub Pages source files.


## Coding question display

- Coding questions can include a formatted, read-only code or pseudocode block inside the question; students still answer using the four MCQ options.
