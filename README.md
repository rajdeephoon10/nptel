# NPTEL Manual MCQ Practice App

Interactive quiz app for practicing NPTEL-style assignment questions that you enter manually.

The app shows an assignment dropdown. When you choose an assignment, all questions for that assignment appear together. Clicking any option immediately reveals the correct answer and reason for that question.

## Add Or Edit Questions

Edit:

```text
frontend/src/assignments.js
```

Use this shape for each question:

```js
{
  id: "assignment-2-question-1",
  question: "Your question text",
  options: {
    A: "First option",
    B: "Second option",
    C: "Third option",
    D: "Fourth option"
  },
  correctAnswer: "A",
  reason: "Why option A is correct."
}
```

To add another assignment, add another object to the `assignments` array with its own `id`, `title`, and `questions`.

## Project Structure

```text
frontend/
  index.html
  package.json
  src/
    App.jsx
    assignments.js
    main.jsx
    styles.css
```

## Run Locally

```bash
cd frontend
npm install
npm run dev
```

Then open the Vite URL shown in the terminal, usually:

```text
http://localhost:5173
```
