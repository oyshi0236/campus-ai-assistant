
import { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function Quiz() {
  const [topic, setTopic] = useState("");
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerateQuiz = async () => {
    if (!topic.trim()) {
      setError("Please enter a quiz topic.");
      return;
    }

    if (topic.trim().length > 200) {
      setError("Topic must not exceed 200 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setQuestions([]);
      setAnswers({});
      setSubmitted(false);

      const response = await fetch(
        `${API_BASE_URL}/generate-quiz`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            topic: topic.trim(),
            numberOfQuestions: Number(numberOfQuestions)
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to generate quiz."
        );
      }

      setQuestions(result.data.questions);
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionIndex, selectedOption) => {
    if (submitted) return;

    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: selectedOption
    }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length !== questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    setError("");
    setSubmitted(true);
  };

  const score = questions.reduce((total, question, index) => {
    return total +
      (answers[index] === question.correctAnswer ? 1 : 0);
  }, 0);

  return (
    <div className="container py-4">
      <h2>Quiz Generator</h2>
      <p>Generate multiple-choice questions using AI.</p>

      <div className="mb-3">
        <label className="form-label">Quiz Topic</label>
        <input
          type="text"
          className="form-control"
          placeholder="Example: Database Management System"
          maxLength={200}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <label className="form-label">
          Number of Questions
        </label>

        <select
          className="form-select"
          value={numberOfQuestions}
          onChange={(e) =>
            setNumberOfQuestions(Number(e.target.value))
          }
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
            <option key={number} value={number}>
              {number}
            </option>
          ))}
        </select>
      </div>

      <button
        className="btn btn-primary"
        onClick={handleGenerateQuiz}
        disabled={loading}
      >
        {loading ? "Generating Quiz..." : "Generate Quiz"}
      </button>

      {error && (
        <div className="alert alert-danger mt-3">
          {error}
        </div>
      )}

      {questions.length > 0 && (
        <div className="mt-4">
          <h4>Generated Questions</h4>

          {questions.map((question, index) => (
            <div className="card mb-3" key={index}>
              <div className="card-body">
                <h5>
                  {index + 1}. {question.question}
                </h5>

                {question.options.map((option, optionIndex) => {
                  const isCorrect =
                    option === question.correctAnswer;

                  const isSelected =
                    answers[index] === option;

                  return (
                    <div className="form-check my-2" key={optionIndex}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name={`question-${index}`}
                        id={`question-${index}-option-${optionIndex}`}
                        checked={isSelected}
                        disabled={submitted}
                        onChange={() =>
                          handleAnswer(index, option)
                        }
                      />

                      <label
                        className="form-check-label"
                        htmlFor={`question-${index}-option-${optionIndex}`}
                      >
                        {option}
                      </label>

                      {submitted && isCorrect && (
                        <span className="text-success ms-2">
                          Correct answer
                        </span>
                      )}
                    </div>
                  );
                })}

                {submitted && (
                  <div className="mt-3">
                    <p className={
                      answers[index] === question.correctAnswer
                        ? "text-success"
                        : "text-danger"
                    }>
                      {answers[index] === question.correctAnswer
                        ? "Correct!"
                        : "Incorrect!"}
                    </p>

                    <p>
                      <strong>Explanation:</strong>{" "}
                      {question.explanation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}

          {!submitted ? (
            <button
              className="btn btn-success"
              onClick={handleSubmit}
            >
              Submit Answers
            </button>
          ) : (
            <div className="alert alert-info">
              <h4>Quiz Result</h4>
              <h5>
                Your Score: {score} / {questions.length}
              </h5>
              <p>
                Correct: {score} | Incorrect:{" "}
                {questions.length - score}
              </p>

              <button
                className="btn btn-primary"
                onClick={handleGenerateQuiz}
              >
                Generate Another Quiz
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Quiz;
