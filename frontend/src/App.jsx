import { useEffect, useMemo, useState } from "react";
import { assignments } from "./assignments";

const courses = [
  {
    id: "llm",
    title: "LLM"
  },
  {
    id: "affective-computing",
    title: "Affective Computing"
  }
];

function App() {
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [reviewFlags, setReviewFlags] = useState({});
  const [visitedQuestions, setVisitedQuestions] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const courseAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.courseId === selectedCourseId),
    [selectedCourseId]
  );

  const selectedCourse = courses.find((course) => course.id === selectedCourseId);

  const selectedAssignment = useMemo(
    () => courseAssignments.find((assignment) => assignment.id === selectedAssignmentId),
    [courseAssignments, selectedAssignmentId]
  );

  const currentQuestion = selectedAssignment?.questions[currentQuestionIndex] ?? null;

  useEffect(() => {
    if (!selectedAssignment?.questions.length) {
      return;
    }

    const firstQuestionId = selectedAssignment.questions[0].id;

    setVisitedQuestions((currentVisitedQuestions) => ({
      ...currentVisitedQuestions,
      [firstQuestionId]: true
    }));
  }, [selectedAssignment]);

  function handleCourseChange(event) {
    setSelectedCourseId(event.target.value);
    setSelectedAssignmentId("");
    setSelectedAnswers({});
    setReviewFlags({});
    setVisitedQuestions({});
    setCurrentQuestionIndex(0);
  }

  function handleAssignmentChange(event) {
    setSelectedAssignmentId(event.target.value);
    setSelectedAnswers({});
    setReviewFlags({});
    setVisitedQuestions({});
    setCurrentQuestionIndex(0);
  }

  function markQuestionVisited(questionId) {
    setVisitedQuestions((currentVisitedQuestions) => ({
      ...currentVisitedQuestions,
      [questionId]: true
    }));
  }

  function goToQuestion(index) {
    if (!selectedAssignment) {
      return;
    }

    const safeIndex = Math.max(0, Math.min(index, selectedAssignment.questions.length - 1));
    const nextQuestion = selectedAssignment.questions[safeIndex];

    setCurrentQuestionIndex(safeIndex);
    markQuestionVisited(nextQuestion.id);
  }

  function moveQuestion(step) {
    goToQuestion(currentQuestionIndex + step);
  }

  function handleAnswerClick(questionId, answerKey) {
    markQuestionVisited(questionId);

    setSelectedAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionId]: answerKey
    }));
  }

  function handleClearResponse() {
    if (!currentQuestion) {
      return;
    }

    setSelectedAnswers((currentAnswers) => {
      const nextAnswers = { ...currentAnswers };
      delete nextAnswers[currentQuestion.id];
      return nextAnswers;
    });
  }

  function handleToggleReview() {
    if (!currentQuestion) {
      return;
    }

    markQuestionVisited(currentQuestion.id);

    setReviewFlags((currentReviewFlags) => ({
      ...currentReviewFlags,
      [currentQuestion.id]: !currentReviewFlags[currentQuestion.id]
    }));
  }

  function handleSaveAndNext() {
    if (!selectedAssignment) {
      return;
    }

    if (currentQuestionIndex < selectedAssignment.questions.length - 1) {
      moveQuestion(1);
    }
  }

  function handleMarkForReviewAndNext() {
    if (!currentQuestion) {
      return;
    }

    markQuestionVisited(currentQuestion.id);

    setReviewFlags((currentReviewFlags) => ({
      ...currentReviewFlags,
      [currentQuestion.id]: true
    }));

    if (selectedAssignment && currentQuestionIndex < selectedAssignment.questions.length - 1) {
      goToQuestion(currentQuestionIndex + 1);
    }
  }

  function getCorrectAnswers(question) {
    return question.correctAnswers || [question.correctAnswer];
  }

  function getCorrectAnswerText(question) {
    return getCorrectAnswers(question)
      .map((answerKey) => `${answerKey}. ${question.options[answerKey]}`)
      .join("; ");
  }

  function getExplanationText(question) {
    return question.explanationEnglish || question.reason;
  }

  function getQuestionStatus(question) {
    const isAnswered = Boolean(selectedAnswers[question.id]);
    const isMarkedForReview = Boolean(reviewFlags[question.id]);
    const isVisited = Boolean(visitedQuestions[question.id]);

    if (isAnswered && isMarkedForReview) {
      return "answered-review";
    }

    if (isAnswered) {
      return "answered";
    }

    if (isMarkedForReview) {
      return "review";
    }

    if (isVisited) {
      return "not-answered";
    }

    return "not-visited";
  }

  const questionStats = selectedAssignment
    ? selectedAssignment.questions.reduce(
        (stats, question) => {
          const status = getQuestionStatus(question);
          stats[status] += 1;
          return stats;
        },
        {
          "not-visited": 0,
          "not-answered": 0,
          answered: 0,
          review: 0,
          "answered-review": 0
        }
      )
    : null;

  const activeQuestionNumber = currentQuestionIndex + 1;
  const activeQuestionStatus = currentQuestion ? getQuestionStatus(currentQuestion) : null;
  const selectedAnswer = currentQuestion ? selectedAnswers[currentQuestion.id] : null;
  const isAnswered = Boolean(selectedAnswer);
  const isAnswerCorrect =
    currentQuestion && selectedAnswer
      ? getCorrectAnswers(currentQuestion).includes(selectedAnswer)
      : false;

  return (
    <main className="page">
      <section className="exam-shell">
        <header className="portal-header">
          <div className="brand-block">
            <div className="brand-mark" aria-hidden="true">
              <span />
            </div>
            <div>
              <p className="brand-kicker">National Practice Portal</p>
              <h1>NPTEL Examination Interface</h1>
              <p className="brand-subtitle">
                Practice in a focused exam-style layout with instant explanations.
              </p>
            </div>
          </div>

          <div className="candidate-panel">
            <div className="candidate-avatar" aria-hidden="true">
              N
            </div>
            <div className="candidate-meta">
              <p>
                Candidate: <strong>NPTEL Learner</strong>
              </p>
              <p>
                Subject: <strong>{selectedCourse?.title || "Choose Course"}</strong>
              </p>
              <p>
                Mode: <span className="timer-pill">Practice Mode</span>
              </p>
            </div>
          </div>
        </header>

        <section className="toolbar-band">
          <div className="subject-strip">
            {courses.map((course) => (
              <button
                className={`subject-chip${selectedCourseId === course.id ? " active" : ""}`}
                key={course.id}
                onClick={() => handleCourseChange({ target: { value: course.id } })}
                type="button"
              >
                {course.title}
              </button>
            ))}
          </div>

          <div className="toolbar-controls">
            <label className="toolbar-field">
              <span>Course</span>
              <select value={selectedCourseId} onChange={handleCourseChange}>
                <option value="">Select a course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="toolbar-field">
              <span>Assignment</span>
              <select
                disabled={!selectedCourseId}
                value={selectedAssignmentId}
                onChange={handleAssignmentChange}
              >
                <option value="">
                  {selectedCourseId ? "Select assignment" : "Select a course first"}
                </option>
                {courseAssignments.map((assignment) => (
                  <option key={assignment.id} value={assignment.id}>
                    {assignment.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {!selectedAssignment && (
          <section className="empty-screen">
            <p className="empty-tag">Exam workspace</p>
            <h2>{selectedCourse ? selectedCourse.title : "Choose a course to begin"}</h2>
            <p>
              {selectedCourse
                ? "Select an assignment to open the question palette, answer panel, and explanation view."
                : "Pick a course and assignment to load the full exam-style practice interface."}
            </p>
          </section>
        )}

        {selectedAssignment && currentQuestion && (
          <section className="exam-layout">
            <div className="question-stage">
              <div className="question-stage-header">
                <div>
                  <p className="section-label">{selectedAssignment.title}</p>
                  <h2>
                    Question {activeQuestionNumber}
                    <span className={`status-pill ${activeQuestionStatus}`}>
                      {activeQuestionStatus.replace("-", " ")}
                    </span>
                  </h2>
                </div>
                <div className="question-progress">
                  <strong>{selectedAssignment.questions.length}</strong>
                  <span>Total Questions</span>
                </div>
              </div>

              <article className="question-board">
                <p className="question-text">{currentQuestion.question}</p>

                <div className="options-stack">
                  {Object.entries(currentQuestion.options).map(([key, value]) => {
                    const isSelected = selectedAnswer === key;
                    const isCorrect = getCorrectAnswers(currentQuestion).includes(key);
                    const revealState =
                      isAnswered && (isCorrect ? " correct-option" : isSelected ? " wrong-option" : "");

                    return (
                      <button
                        className={`option-button${isSelected ? " selected" : ""}${revealState}`}
                        key={key}
                        onClick={() => handleAnswerClick(currentQuestion.id, key)}
                        type="button"
                      >
                        <span>{key}</span>
                        {value}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className={`feedback ${isAnswerCorrect ? "correct" : "incorrect"}`}>
                    <p className="feedback-result">{isAnswerCorrect ? "Correct Response" : "Check This One"}</p>
                    <strong>
                      Correct answer{getCorrectAnswers(currentQuestion).length > 1 ? "s" : ""}:{" "}
                      {getCorrectAnswerText(currentQuestion)}
                    </strong>

                    <div className="explanation-grid">
                      <div className="explanation-card">
                        <h3>English Explanation</h3>
                        <p>{getExplanationText(currentQuestion)}</p>
                        {currentQuestion.exampleEnglish && (
                          <>
                            <h3>Real-Life Example</h3>
                            <p>{currentQuestion.exampleEnglish}</p>
                          </>
                        )}
                      </div>

                      {(currentQuestion.explanationHinglish || currentQuestion.exampleHinglish) && (
                        <div className="explanation-card">
                          {currentQuestion.explanationHinglish && (
                            <>
                              <h3>Hinglish Explanation</h3>
                              <p>{currentQuestion.explanationHinglish}</p>
                            </>
                          )}
                          {currentQuestion.exampleHinglish && (
                            <>
                              <h3>Real-Life Example</h3>
                              <p>{currentQuestion.exampleHinglish}</p>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>

              <div className="action-row">
                <button className="action-button success" onClick={handleSaveAndNext} type="button">
                  Save & Next
                </button>
                <button className="action-button warning" onClick={handleMarkForReviewAndNext} type="button">
                  Save & Mark for Review
                </button>
                <button className="action-button secondary" onClick={handleToggleReview} type="button">
                  {reviewFlags[currentQuestion.id] ? "Unmark Review" : "Mark for Review"}
                </button>
                <button className="action-button ghost" onClick={handleClearResponse} type="button">
                  Clear Response
                </button>
              </div>

              <div className="footer-nav">
                <button
                  className="nav-button"
                  disabled={currentQuestionIndex === 0}
                  onClick={() => moveQuestion(-1)}
                  type="button"
                >
                  Previous
                </button>
                <button
                  className="nav-button primary"
                  disabled={currentQuestionIndex === selectedAssignment.questions.length - 1}
                  onClick={() => moveQuestion(1)}
                  type="button"
                >
                  Next
                </button>
              </div>
            </div>

            <aside className="status-sidebar">
              <div className="legend-panel">
                <h3>Question Summary</h3>
                <div className="legend-grid">
                  <div className="legend-item">
                    <span className="legend-badge not-visited">{questionStats["not-visited"]}</span>
                    <span>Not Visited</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-badge not-answered">{questionStats["not-answered"]}</span>
                    <span>Not Answered</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-badge answered">{questionStats.answered}</span>
                    <span>Answered</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-badge review">{questionStats.review}</span>
                    <span>Marked for Review</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-badge answered-review">{questionStats["answered-review"]}</span>
                    <span>Answered & Review</span>
                  </div>
                </div>
              </div>

              <div className="palette-panel">
                <div className="palette-header">
                  <h3>Question Palette</h3>
                  <p>
                    {Object.keys(selectedAnswers).length} / {selectedAssignment.questions.length} attempted
                  </p>
                </div>

                <div className="palette-grid">
                  {selectedAssignment.questions.map((question, index) => {
                    const status = getQuestionStatus(question);
                    const isActive = index === currentQuestionIndex;

                    return (
                      <button
                        className={`palette-button ${status}${isActive ? " active" : ""}`}
                        key={question.id}
                        onClick={() => goToQuestion(index)}
                        type="button"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </section>
        )}
      </section>
    </main>
  );
}

export default App;
