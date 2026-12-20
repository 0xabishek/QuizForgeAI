/* QuizForgeAI — separate-page edition (HTML + CSS + vanilla JS) */
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";
const $ = (id) => document.getElementById(id);
const STORE_KEY = "quizforgeai_active_quiz";
const state = {
  questions: [], answers: [], current: 0,
  name: "", topic: "", difficulty: "Medium", audience: "College"
};

if ($("year")) $("year").textContent = new Date().getFullYear();

// Settings exist on the setup page only.
if ($("modelName")) {
  const savedModel = sessionStorage.getItem("qf_model");
  if (savedModel) $("modelName").value = savedModel;
  const savedKey = sessionStorage.getItem("qf_api_key");
  if (savedKey) $("apiKey").value = savedKey;
}
if ($("settingsBtn")) $("settingsBtn").addEventListener("click", () => $("settingsDialog").showModal());
if ($("saveSettingsBtn")) $("saveSettingsBtn").addEventListener("click", saveSettings);
if ($("clearKeyBtn")) $("clearKeyBtn").addEventListener("click", clearKey);
if ($("topic")) $("topic").addEventListener("input", () => {
  $("charCount").textContent = `${$("topic").value.length.toLocaleString()} / 12,000`;
});
if ($("quizForm")) $("quizForm").addEventListener("submit", generateQuiz);
if ($("prevBtn")) $("prevBtn").addEventListener("click", () => moveQuestion(-1));
if ($("nextBtn")) $("nextBtn").addEventListener("click", () => moveQuestion(1));
if ($("retryBtn")) $("retryBtn").addEventListener("click", retryQuiz);
if ($("exportBtn")) $("exportBtn").addEventListener("click", exportQuiz);
if ($("printBtn")) $("printBtn").addEventListener("click", () => window.print());
if ($("newQuizBtn")) $("newQuizBtn").addEventListener("click", () => location.href = "index.html");

// Restore the quiz when opening quiz.html or result.html.
if ($("quizSection") || $("resultSection")) {
  const restored = readQuiz();
  if (!restored) {
    showToast("No active quiz found. Please create a quiz first.");
    setTimeout(() => location.replace("index.html"), 1200);
  } else {
    Object.assign(state, restored);
    if ($("quizSection")) renderQuestion();
    if ($("resultSection")) renderResults();
  }
}

function saveSettings() {
  const key = $("apiKey").value.trim();
  const model = $("modelName").value.trim();
  if (!key) { $("settingsStatus").textContent = "Enter your Gemini API key first."; return; }
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) { $("settingsStatus").textContent = "Enter a valid model ID."; return; }
  sessionStorage.setItem("qf_api_key", key);
  sessionStorage.setItem("qf_model", model);
  $("settingsStatus").textContent = "Settings saved for this browser session.";
  showToast("Gemini settings saved.");
  setTimeout(() => $("settingsDialog").close(), 650);
}
function clearKey() {
  sessionStorage.removeItem("qf_api_key");
  $("apiKey").value = "";
  $("settingsStatus").textContent = "API key cleared from this tab session.";
}
function getKey() { return sessionStorage.getItem("qf_api_key") || ""; }
function getModel() { return sessionStorage.getItem("qf_model") || "gemini-2.5-flash"; }
function persistQuiz() { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); }
function readQuiz() {
  try {
    const data = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
    if (!data || !Array.isArray(data.questions) || !Array.isArray(data.answers) || !data.questions.length) return null;
    return data;
  } catch { return null; }
}

async function generateQuiz(event) {
  event.preventDefault();
  const topic = $("topic").value.trim();
  if (topic.length < 3) return showToast("Please enter a topic or study material.");
  if (!getKey()) { $("settingsDialog").showModal(); $("settingsStatus").textContent = "Add your Gemini API key to continue."; return; }

  state.name = $("participantName").value.trim();
  state.topic = topic;
  state.difficulty = $("difficulty").value;
  state.audience = $("audience").value;
  const count = Number($("questionCount").value);
  setLoading(true);
  try {
    state.questions = await requestGemini({ topic, count, difficulty: state.difficulty, audience: state.audience });
    state.answers = Array(state.questions.length).fill(null);
    state.current = 0;
    persistQuiz();
    location.href = "quiz.html";
  } catch (error) {
    console.error(error);
    showToast(error.message || "Could not generate quiz. Please try again.");
  } finally { setLoading(false); }
}

async function requestGemini({ topic, count, difficulty, audience }) {
  const prompt = `You are an expert assessment designer. Create exactly ${count} original multiple-choice questions based only on the subject/material below.
Target audience: ${audience}. Difficulty: ${difficulty}.
Rules:
- Each question must have exactly four distinct options.
- Exactly one option must be correct.
- Avoid ambiguous wording and trick questions.
- Provide a concise explanation that teaches why the correct option is right.
- Keep the questions relevant to the provided topic/material.
- For programming, output-tracing, SQL, algorithms, or pseudocode questions, put the code/pseudocode in a separate "code" field. Keep the question stem in "question" and do not put the code inside the question text.
- For questions that do not need code, set "code" to an empty string.
- Preserve line breaks and indentation in the "code" field.
- Return only valid JSON matching the schema. Do not wrap in markdown fences.
- "correct_answer" must be the exact text of one of the four options, not its letter.
- Options must be an array of four strings.
Subject / study material:
${topic}`;
  const endpoint = `${API_BASE}${encodeURIComponent(getModel())}:generateContent?key=${encodeURIComponent(getKey())}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.65, responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: { questions: { type: "ARRAY", items: {
            type: "OBJECT",
            properties: {
              question: { type: "STRING" },
              code: { type: "STRING" },
              options: { type: "ARRAY", items: { type: "STRING" } },
              correct_answer: { type: "STRING" },
              explanation: { type: "STRING" }
            },
            required: ["question", "options", "correct_answer", "explanation"]
          }}},
          required: ["questions"]
        }
      }
    })
  });
  let payload;
  try { payload = await response.json(); }
  catch { throw new Error("Gemini returned an unreadable response. Check the model and API key."); }
  if (!response.ok) {
    const detail = payload?.error?.message || `Gemini request failed (${response.status}).`;
    if (response.status === 401 || response.status === 403) throw new Error(`API key or permissions problem: ${detail}`);
    if (response.status === 404) throw new Error(`Model not found. Check the model ID. ${detail}`);
    if (response.status === 429) throw new Error(`Gemini quota or rate limit reached: ${detail}`);
    throw new Error(detail);
  }
  const rawText = payload?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
  if (!rawText) throw new Error(payload?.promptFeedback?.blockReason ? `Gemini blocked this prompt (${payload.promptFeedback.blockReason}).` : "Gemini did not return quiz content.");
  let parsed;
  try { parsed = JSON.parse(rawText); } catch { throw new Error("Gemini returned invalid quiz JSON. Please generate again."); }
  if (!Array.isArray(parsed.questions) || !parsed.questions.length) throw new Error("No questions were returned. Try a more specific topic.");
  return parsed.questions.slice(0, count).map((q, i) => {
    const options = Array.isArray(q.options) ? q.options.map(String).slice(0, 4) : [];
    const answer = String(q.correct_answer || "");
    if (!q.question || options.length !== 4 || !options.includes(answer)) throw new Error(`Question ${i + 1} has an invalid answer format.`);
    return {
      question: String(q.question),
      code: typeof q.code === "string" ? q.code : "",
      options,
      correct_answer: answer,
      explanation: String(q.explanation || "Review the correct answer and related concept.")
    };
  });
}
function setLoading(loading) {
  $("generateBtn").disabled = loading;
  $("generateLabel").textContent = loading ? "Creating your quiz" : "Generate my quiz";
  $("generateLabel").classList.toggle("loading-dots", loading);
}
function appendCodeBlock(container, code) {
  if (!code || !code.trim()) return;
  const wrapper = document.createElement("div");
  wrapper.className = "question-code";
  wrapper.setAttribute("aria-label", "Code or pseudocode");
  const label = document.createElement("div");
  label.className = "question-code-label";
  label.textContent = "CODE / PSEUDOCODE";
  const pre = document.createElement("pre");
  const codeElement = document.createElement("code");
  codeElement.textContent = code;
  pre.append(codeElement);
  wrapper.append(label, pre);
  container.append(wrapper);
}

function renderQuestion() {
  const q = state.questions[state.current];
  if (!q) return location.replace("index.html");
  const total = state.questions.length, answer = state.answers[state.current];
  $("progressText").textContent = `QUESTION ${state.current + 1} OF ${total}`;
  $("progressPercent").textContent = `${Math.round(((state.current + 1) / total) * 100)}%`;
  $("progressBar").style.width = `${((state.current + 1) / total) * 100}%`;
  $("questionNumber").textContent = `Question ${String(state.current + 1).padStart(2, "0")}`;
  $("difficultyTag").textContent = state.difficulty.toUpperCase();
  $("quizTitle").textContent = state.topic.length > 45 ? `${state.topic.slice(0, 45)}…` : state.topic;
  $("questionText").textContent = q.question;
  const questionCode = $("questionCode");
  if (questionCode) {
    questionCode.replaceChildren();
    appendCodeBlock(questionCode, q.code);
  }
  $("optionsList").replaceChildren();
  q.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "option-button";
    const letter = document.createElement("span"); letter.className = "option-letter"; letter.textContent = String.fromCharCode(65 + index);
    const text = document.createElement("span"); text.textContent = option;
    button.append(letter, text);
    if (answer !== null) {
      button.disabled = true;
      if (option === q.correct_answer) button.classList.add("correct");
      else if (option === answer) button.classList.add("incorrect");
    }
    button.addEventListener("click", () => selectAnswer(option));
    $("optionsList").append(button);
  });
  const feedback = $("feedbackBox");
  if (answer !== null) {
    const correct = answer === q.correct_answer;
    feedback.classList.remove("hidden", "wrong"); if (!correct) feedback.classList.add("wrong");
    feedback.replaceChildren();
    const title = document.createElement("b"); title.textContent = correct ? "✓ Correct answer!" : "✕ Not quite — here's the answer";
    const explanation = document.createElement("span"); explanation.textContent = `${q.correct_answer}. ${q.explanation}`;
    feedback.append(title, explanation);
  } else { feedback.classList.add("hidden"); feedback.classList.remove("wrong"); }
  $("prevBtn").disabled = state.current === 0;
  $("nextBtn").disabled = answer === null;
  $("nextBtn").textContent = state.current === total - 1 ? "See results →" : "Next question →";
  updateScore();
}
function selectAnswer(option) {
  if (state.answers[state.current] !== null) return;
  state.answers[state.current] = option; persistQuiz(); renderQuestion();
}
function moveQuestion(direction) {
  const next = state.current + direction;
  if (next < 0) return;
  if (next >= state.questions.length) {
    persistQuiz();
    location.href = "result.html";
    return;
  }
  state.current = next; persistQuiz(); renderQuestion();
}
function updateScore() {
  const score = state.answers.reduce((sum, answer, i) => sum + (answer !== null && answer === state.questions[i].correct_answer ? 1 : 0), 0);
  $("scoreNumber").innerHTML = `${score}<span> / ${state.questions.length}</span>`;
  $("scoreBar").style.width = `${(score / state.questions.length) * 100}%`;
}
function renderResults() {
  const total = state.questions.length;
  const score = state.answers.reduce((sum, answer, i) => sum + (answer === state.questions[i].correct_answer ? 1 : 0), 0);
  const percent = Math.round(score / total * 100);
  $("finalScore").textContent = `${score} / ${total}`;
  $("resultHeading").textContent = percent >= 80 ? "Outstanding work!" : percent >= 50 ? "Good effort!" : "Keep building your knowledge!";
  $("resultMessage").textContent = `${state.name ? `${state.name}, y` : "Y"}ou scored ${percent}%. Review the explanations below to strengthen your understanding.`;
  $("reviewList").replaceChildren();
  const heading = document.createElement("h3"); heading.textContent = "Answer review"; $("reviewList").append(heading);
  state.questions.forEach((q, i) => {
    const item = document.createElement("div"); item.className = "review-item";
    const title = document.createElement("b"); title.textContent = `${i + 1}. ${q.question}`;
    const result = document.createElement("p"); result.className = state.answers[i] === q.correct_answer ? "review-correct" : "review-wrong";
    result.textContent = `${state.answers[i] === q.correct_answer ? "Correct" : "Your answer"}: ${state.answers[i] || "Not answered"} · Correct: ${q.correct_answer}`;
    const explanation = document.createElement("p"); explanation.textContent = q.explanation;
    item.append(title);
    appendCodeBlock(item, q.code);
    item.append(result, explanation);
    $("reviewList").append(item);
  });
}
function retryQuiz() {
  state.answers = Array(state.questions.length).fill(null); state.current = 0; persistQuiz();
  location.href = "quiz.html";
}
function exportQuiz() {
  const exportData = {
    app: "QuizForgeAI", exported_at: new Date().toISOString(),
    participant: state.name || null, topic: state.topic, difficulty: state.difficulty, audience: state.audience,
    score: state.answers.reduce((s, a, i) => s + (a === state.questions[i].correct_answer ? 1 : 0), 0),
    total: state.questions.length,
    questions: state.questions.map((q, i) => ({ ...q, user_answer: state.answers[i], is_correct: state.answers[i] === q.correct_answer }))
  };
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = "quizforgeai-quiz.json"; a.click(); URL.revokeObjectURL(url);
}
function showToast(message) {
  const toast = $("toast"); if (!toast) return;
  toast.textContent = message; toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 4200);
}


// ======================================
// QuizForgeAI - Gemini API Key Handling
// ======================================

let geminiApiKey = "";
let geminiModel = "gemini-3.5-flash-lite";

const apiKeyInput = document.getElementById("apiKey");
const modelInput = document.getElementById("modelName");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const clearKeyBtn = document.getElementById("clearKeyBtn");
const settingsStatus = document.getElementById("settingsStatus");

// Save settings
saveSettingsBtn?.addEventListener("click", () => {
  const key = apiKeyInput.value.trim();
  const model = modelInput.value.trim();

  if (!key) {
    settingsStatus.textContent = "Please enter your Gemini API key.";
    return;
  }

  geminiApiKey = key;
  geminiModel = model || "gemini-3.5-flash-lite";

  apiKeyInput.value = "";

  settingsStatus.textContent = "Gemini settings saved successfully!";
});

// Clear settings
clearKeyBtn?.addEventListener("click", () => {
  geminiApiKey = "";
  geminiModel = "gemini-3.5-flash-lite";

  apiKeyInput.value = "";
  modelInput.value = geminiModel;

  settingsStatus.textContent = "API key cleared.";
});

const apiKey = geminiApiKey;
const model = geminiModel;

if (!apiKey) {
  throw new Error("Please configure your Gemini API key.");
}