# QuizForgeAI – AI-Powered MCQ Generator

QuizForgeAI is an AI-powered Multiple Choice Question (MCQ) Generator Web Application that uses **Google Gemini AI** to generate customized quizzes based on user-provided topics.

Create quizzes for learning, practice, assessments, and programming education with automatically generated questions, answer options, correct answers, and explanations.

## 🚀 Features

- 🤖 **AI-Powered Question Generation** – Generate MCQs using Google Gemini AI.
- 📚 **Custom Topics** – Enter any subject, topic, or learning material.
- 🔢 **Flexible Question Count** – Choose the number of questions.
- 🎯 **Difficulty Levels** – Easy, Medium, and Hard.
- 💻 **Coding Questions** – Supports programming-related questions with formatted code snippets.
- 📝 **Multiple-Choice Answers** – Four answer options for each question.
- ✅ **Answer Explanations** – Understand why an answer is correct.
- 📊 **Quiz Results** – View scores and review correct and incorrect answers.
- 📄 **Export Results** – Download quiz results as JSON or print/save as PDF.
- 🎨 **Modern Dashboard** – Responsive interface with attractive styling and animations.
- 🔐 **User API Key** – Users provide their own Google Gemini API key.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript (ES6+) | Application functionality |
| Google Gemini API | AI-powered question generation |
| Web Crypto API | Browser-side cryptographic operations |
| GitHub Pages | Static website hosting |

## 📁 Project Structure

```text
QuizForgeAI/
│
├── index.html
├── quiz.html
├── result.html
├── styles.css
├── app.js
├── README.md
├── LICENSE
└── .gitignore
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/QuizForgeAI.git
```

### 2. Open the project

```bash
cd QuizForgeAI
```

### 3. Run locally

You can use Python's built-in HTTP server:

```bash
python -m http.server 5500
```

Open your browser:

```text
http://localhost:5500
```

You can also use the VS Code Live Server extension.

## 🔑 Gemini API Configuration

QuizForgeAI uses the Google Gemini API to generate questions.

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Create your own Gemini API key.
4. Open QuizForgeAI.
5. Open Gemini Configuration.
6. Enter your API key.
7. Select the Gemini model.
8. Save your settings and start generating quizzes.

**Important Security Notice:**

- Each user should use their own Gemini API key.
- Never publish API keys in GitHub repositories.
- Direct browser API requests can expose keys to browser inspection and scripts running on the page.
- Browser-side encryption does not guarantee complete API key protection.
- Use a trusted server-side proxy for stronger protection in public production deployments.

## 🌐 Deployment with GitHub Pages

1. Push your project files to your GitHub repository.
2. Open the repository on GitHub.
3. Navigate to **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**.
5. Select the `main` branch.
6. Select the `/ (root)` folder.
7. Click **Save**.

Your website will be available at:

```text
https://YOUR-USERNAME.github.io/QuizForgeAI/
```

## 📸 Application Pages

| Page | Description |
|---|---|
| `index.html` | Quiz setup and Gemini configuration |
| `quiz.html` | Interactive quiz interface |
| `result.html` | Quiz score and answer review |

## 🔮 Future Enhancements

- More AI model integrations.
- Additional programming languages.
- Improved quiz analytics.
- User accounts and quiz history.
- Secure backend API integration.
- Custom quiz export formats.

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork this repository.
2. Create a new feature branch.
3. Commit your changes.
4. Submit a Pull Request.

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

## 👨‍💻 Developer

**Created by ABISHEK V**

---

⭐ If you find QuizForgeAI useful, consider giving this repository a star on GitHub!

**QuizForgeAI – Create Smarter Quizzes with AI.**
