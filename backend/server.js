
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const { pool, connectDB } = require("./config/db");
require("dotenv").config();

const app = express();


const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://campus-ai-assistant-frontend.onrender.com"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Security Headers
app.use(helmet());
app.use(express.json({
  limit: "1mb"
}));

// General API Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

// Apply rate limiting to API routes
app.use("/api", apiLimiter);

// Temporary in-memory history
const history = [];
let nextId = 1;

// Groq AI client (lazy initialization)
let groqClientPromise;

async function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  if (!groqClientPromise) {
    groqClientPromise = import("groq-sdk").then(({ default: Groq }) => {
      return new Groq({
        apiKey: process.env.GROQ_API_KEY
      });
    });
  }

  return groqClientPromise;
}

// Common Groq AI response helper
async function generateAIResponse(systemPrompt, userPrompt, options = {}) {
  const groq = await getGroqClient();

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
    messages: [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: userPrompt
      }
    ],
    ...options
  });

  return response.choices?.[0]?.message?.content || "";
}

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Campus AI Assistant API is running"
  });
});

// Welcome
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Campus AI Assistant"
  });
});

// 1. Ask API - Groq AI
app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (
      !question ||
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Question is required"
      });
    }

    if (question.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Question must not exceed 2000 characters"
      });
    }

    const answer = await generateAIResponse(
      "You are Campus AI Assistant. Answer students clearly, accurately and in simple language.",
      `Student question: ${question.trim()}`
    );

    if (!answer) {
      return res.status(502).json({
        success: false,
        message: "AI returned an empty response"
      });
    }

    const result = await pool.query(
  `INSERT INTO chat_history (question, answer)
   VALUES ($1, $2)
   RETURNING id, question, answer, created_at`,
  [question.trim(), answer.trim()]
);

const savedRecord = result.rows[0];

const record = {
  id: savedRecord.id,
  type: "question",
  input: savedRecord.question,
  answer: savedRecord.answer,
  createdAt: savedRecord.created_at
};

return res.status(200).json({
  success: true,
  message: "AI response generated and saved successfully",
  data: record
});

  } catch (error) {
    console.error("Groq Ask API Error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to generate AI response. Please try again."
    });
  }
});

// 2. Summarize API - Groq AI
app.post("/api/summarize", async (req, res) => {
  try {
    const { text } = req.body;

    if (
      !text ||
      typeof text !== "string" ||
      !text.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Text is required"
      });
    }

    if (text.length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Text must not exceed 10000 characters"
      });
    }

    const summary = await generateAIResponse(
      "You are an educational assistant. Summarize text clearly and accurately in simple language. Keep the main ideas and important information. Use bullet points when helpful.",
      `Summarize the following text:\n\n${text.trim()}`
    );

    if (!summary) {
      return res.status(502).json({
        success: false,
        message: "AI returned an empty summary"
      });
    }

    const record = {
      id: nextId++,
      type: "summary",
      input: text.trim(),
      answer: summary,
      createdAt: new Date().toISOString()
    };

    history.push(record);

    return res.status(200).json({
      success: true,
      message: "Summary generated successfully",
      data: {
        originalText: text.trim(),
        summary
      }
    });

  } catch (error) {
  console.error("Groq Summarize API Error:", error.message);

  return res.status(502).json({
    success: false,
    message: "Unable to generate summary. Please try again."
  });
}
});

// 3. Generate Quiz API - Groq AI
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { topic, numberOfQuestions = 5 } = req.body;

    if (
      !topic ||
      typeof topic !== "string" ||
      !topic.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Topic is required"
      });
    }

    if (topic.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Topic must not exceed 200 characters"
      });
    }

    if (
      !Number.isInteger(numberOfQuestions) ||
      numberOfQuestions < 1 ||
      numberOfQuestions > 10
    ) {
      return res.status(400).json({
        success: false,
        message: "numberOfQuestions must be between 1 and 10"
      });
    }

    const output = await generateAIResponse(
      "You are an expert educational quiz generator. Generate accurate, educational multiple-choice questions. Return only a valid JSON object.",
      `Generate exactly ${numberOfQuestions} multiple-choice questions about "${topic.trim()}".

Use this exact JSON structure:
{
  "questions": [
    {
      "question": "Question text",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "correctAnswer": "Option A",
      "explanation": "Explanation of the correct answer"
    }
  ]
}

Rules:
- Generate exactly ${numberOfQuestions} questions.
- Every question must have exactly four options.
- correctAnswer must exactly match one of the four options.
- Explanations must be clear and educational.
- Questions must be factually accurate.
- Do not include Markdown or code fences.`,
      {
        response_format: {
          type: "json_object"
        }
      }
    );

    if (!output) {
      return res.status(502).json({
        success: false,
        message: "AI returned an empty quiz"
      });
    }

    let quiz;

    try {
      quiz = JSON.parse(output);
    } catch (parseError) {
      console.error("Quiz JSON Parse Error:", parseError.message);

      return res.status(502).json({
        success: false,
        message: "AI returned an invalid quiz format"
      });
    }

    if (
      !Array.isArray(quiz.questions) ||
      quiz.questions.length !== numberOfQuestions
    ) {
      return res.status(502).json({
        success: false,
        message: "AI returned an incomplete quiz"
      });
    }

    for (const item of quiz.questions) {
      if (
        typeof item.question !== "string" ||
        !Array.isArray(item.options) ||
        item.options.length !== 4 ||
        !item.options.every(option => typeof option === "string") ||
        typeof item.correctAnswer !== "string" ||
        !item.options.includes(item.correctAnswer) ||
        typeof item.explanation !== "string"
      ) {
        return res.status(502).json({
          success: false,
          message: "AI returned an invalid question structure"
        });
      }
    }

    const record = {
      id: nextId++,
      type: "quiz",
      input: topic.trim(),
      answer: quiz.questions,
      createdAt: new Date().toISOString()
    };

    history.push(record);

    return res.status(200).json({
      success: true,
      message: "Quiz generated successfully",
      data: {
        topic: topic.trim(),
        numberOfQuestions,
        questions: quiz.questions
      }
    });

  } catch (error) {
  console.error("Groq Quiz API Error:", error.message);

  return res.status(502).json({
    success: false,
    message: "Unable to generate quiz. Please try again."
  });
}
});

// 4. History API
// 4. History API - PostgreSQL
app.get("/api/history", async (req, res) => {
  try {
    const requestedLimit = req.query.limit === undefined
      ? 10
      : Number(req.query.limit);

    if (
      !Number.isInteger(requestedLimit) ||
      requestedLimit < 1 ||
      requestedLimit > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and 50"
      });
    }

    const result = await pool.query(
      `SELECT id, question, answer, created_at
       FROM chat_history
       ORDER BY created_at DESC, id DESC
       LIMIT $1`,
      [requestedLimit]
    );

    const countResult = await pool.query(
      "SELECT COUNT(*) FROM chat_history"
    );

    const records = result.rows.map((row) => ({
      id: row.id,
      type: "question",
      input: row.question,
      answer: row.answer,
      createdAt: row.created_at
    }));

    return res.status(200).json({
      success: true,
      total: Number(countResult.rows[0].count),
      data: records
    });

  } catch (error) {
    console.error("History API Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve chat history"
    });
  }
});

// 5. Delete Chat History API
app.delete("/api/history/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Validate ID
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat history ID"
      });
    }

    // Delete record from PostgreSQL
    const result = await pool.query(
      `DELETE FROM chat_history
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    // Check whether record exists
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Chat history not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chat history deleted successfully",
      data: {
        id: result.rows[0].id
      }
    });

  } catch (error) {
    console.error("Delete History API Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete chat history"
    });
  }
});


// Handle unknown endpoints
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found"
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();