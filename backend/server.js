// backend/server.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import neo4j from 'neo4j-driver';
import authRoutes from "./routes/auth.js";
import compilerRoutes from "./routes/compiler.js";
import User from "./models/User.js";



dotenv.config();


const app = express();

// 1. CORS FIRST (Ensure it covers everything)
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// 2. Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(express.json());

// ✅ Neo4j - Make optional (won't crash if not running)
let driver = null;
let neoSession = null;

try {
  driver = neo4j.driver(
    'neo4j://127.0.0.1:7687',
    neo4j.auth.basic('neo4j', 'hrutu2005')
  );
  neoSession = driver.session({ database: "neo4j" });
  console.log("Neo4j driver initialized");
} catch (err) {
  console.warn("⚠️ Neo4j init failed:", err.message);
}

// ---------------- ROUTES ----------------
app.use("/api/auth", authRoutes);
app.use("/api/compile", compilerRoutes);


// ✅ GET ALL STUDENTS
app.get("/api/students", async (req, res) => {
  console.log("GET /api/students called");
  try {
    if (mongoose.connection.readyState !== 1) {
      console.error("MongoDB not connected. State:", mongoose.connection.readyState);
      return res.status(503).json({
        msg: "Database not ready",
        state: mongoose.connection.readyState
      });
    }

    // Attempt to find all users first to see if model is working
    const students = await User.find({ role: "student" }).select("-password").lean();
    console.log(`Found ${students.length} students total`);
    res.json(students);
  } catch (err) {
    console.error("DETAILED FETCH ERROR:", err);
    res.status(500).json({
      msg: "Error fetching students",
      error: err.message,
      stack: err.stack, // Now sending stack for debugging
      mongoState: mongoose.connection.readyState
    });
  }
});

// ✅ GET STUDENTS BY FACULTY SUBJECT
app.get("/api/faculty/students", async (req, res) => {
  const facultySubject = req.query.subject;
  const facultyId = req.query.facultyId;

  console.log(`GET /api/faculty/students called - Subject: "${facultySubject}", FacultyId: "${facultyId}"`);

  try {
    // Get the faculty member's subject if not provided in query but facultyId is
    let subjectToFilter = facultySubject;
    if (facultyId && !subjectToFilter) {
      const faculty = await User.findById(facultyId);
      if (faculty) {
        subjectToFilter = faculty.subject;
      }
    }

    // Fetch all students, filter by subject if provided
    let query = { role: "student" };
    if (subjectToFilter) {
      // Case-insensitive subject matching
      query.subject = { $regex: new RegExp(subjectToFilter, "i") };
    }

    console.log("MongoDB Query:", JSON.stringify(query));

    const students = await User.find(query).select("-password");
    console.log(`Students Found for subject "${subjectToFilter}":`, students.length);

    res.json(students);
  } catch (err) {
    console.error("Error fetching faculty students:", err);
    res.status(500).json({ msg: "Error fetching students" });
  }
});

// ✅ GET CLASS STATISTICS FOR FACULTY
app.get("/api/faculty/class-stats", async (req, res) => {
  try {
    const facultyId = req.query.facultyId;

    // Get faculty subject
    let facultySubject = req.query.subject;

    if (facultyId && !facultySubject) {
      const faculty = await User.findById(facultyId);
      if (faculty) {
        facultySubject = faculty.subject;
      }
    }

    // Get all students with matching subject
    let query = { role: "student" };
    if (facultySubject) {
      query.subject = facultySubject; // Exact match for stats? Or regex? Let's keep consistent
    }

    const students = await User.find(query);

    res.json({
      totalStudents: students.length,
      averageProgress: 75,
      classCompletion: 65
    });
  } catch (err) {
    console.error("Error fetching class stats:", err);
    res.status(500).json({ msg: "Error fetching class stats" });
  }
});

import Submission from "./models/Submission.js";

// ✅ SUBMIT TEST RESULTS
app.post("/api/submissions", async (req, res) => {
  const { studentId, testType, topicId, score, totalQuestions, results, weakTopics } = req.body;

  try {
    // 1. Save to MongoDB
    const newSubmission = new Submission({
      studentId,
      testType,
      topicId,
      score,
      totalQuestions,
      results,
      weakTopics
    });
    await newSubmission.save();

    // 2. Update Neo4j Knowledge Graph (if score is passing, e.g., > 60%)
    if (neoSession && (score / totalQuestions) >= 0.6) {
      try {
        // Ensure Student node exists and link to Topic
        await neoSession.run(
          `
                    MERGE (s:Student {studentId: $studentId})
                    SET s.lastUpdated = datetime()
                    MERGE (t:Topic {topicId: $topicId})
                    MERGE (s)-[r:COMPLETED]->(t)
                    SET r.date = datetime(), r.score = $score
                    `,
          { studentId, topicId, score }
        );
        console.log(`Knowledge Graph updated for student ${studentId} on topic ${topicId}`);
      } catch (neoErr) {
        console.warn("⚠️ Neo4j update failed:", neoErr.message);
      }
    }

    res.status(201).json({ msg: "Submission saved successfully", submission: newSubmission });
  } catch (err) {
    console.error("Submission Error:", err);
    res.status(500).json({ msg: "Error saving submission", error: err.message });
  }
});

// ✅ GET COMPLETED TOPIC IDS FOR A STUDENT
app.get("/api/student/:studentId/completed-topics", async (req, res) => {
  const { studentId } = req.params;

  if (!neoSession) {
    return res.json([]);
  }

  try {
    const result = await neoSession.run(
      `
            MATCH (s:Student {studentId: $studentId})-[:COMPLETED]->(t:Topic)
            RETURN t.topicId as topicId
            `,
      { studentId }
    );

    const completedIds = result.records.map(record => record.get('topicId'));
    res.json(completedIds);
  } catch (error) {
    console.error("Neo4j completed topics error:", error);
    res.status(500).json({ error: "Failed to fetch completed topics" });
  }
});

app.get("/api/course/:courseId/score/:studentId", async (req, res) => {
  const { courseId, studentId } = req.params;

  // Check if Neo4j is available
  if (!neoSession) {
    console.warn("Neo4j not available - returning default values");
    return res.json({ totalTopics: 0, completedTopics: 0, graphScore: 0 });
  }

  try {
    const result = await neoSession.run(
      `
      MATCH (c:Course {courseId: $courseId})-[:HAS_TOPIC]->(t:Topic)
      WITH count(t) AS totalTopics
      MATCH (s:Student {studentId: $studentId})-[:COMPLETED]->(ct:Topic)
      RETURN totalTopics, count(ct) AS completedTopics,
             (count(ct) * 100.0 / totalTopics) AS graphScore
      `,
      { courseId, studentId }
    );

    if (result.records.length === 0) {
      // Fallback: Check if topics exist at all
      const topicsCheck = await neoSession.run("MATCH (t:Topic) RETURN count(t) as count");
      const total = topicsCheck.records[0].get('count').toNumber();
      return res.json({ totalTopics: total, completedTopics: 0, graphScore: 0 });
    }

    const record = result.records[0].toObject();
    // Neo4j integers need conversion
    res.json({
      totalTopics: record.totalTopics.toNumber ? record.totalTopics.toNumber() : record.totalTopics,
      completedTopics: record.completedTopics.toNumber ? record.completedTopics.toNumber() : record.completedTopics,
      graphScore: record.graphScore
    });
  } catch (error) {
    console.error("Neo4j query error:", error);
    res.status(500).json({ error: "Neo4j query failed" });
  }
});

app.get("/api/student/:studentId/detailed-progress", async (req, res) => {
  const { studentId } = req.params;

  if (!neoSession) {
    return res.status(503).json({ error: "Neo4j not connected" });
  }

  try {
    const result = await neoSession.run(
      `
      MATCH (t:Topic {type: 'module'})
      OPTIONAL MATCH (s:Student {studentId: $studentId})-[:COMPLETED]->(t)
      WITH t, s IS NOT NULL AS isCompleted, $studentId AS sid
      OPTIONAL MATCH (p:Topic)-[:PRECEDES]->(t)
      OPTIONAL MATCH (s2:Student {studentId: sid})-[:COMPLETED]->(p)
      RETURN t.topicId AS moduleId, 
             t.name AS moduleName, 
             isCompleted,
             collect(DISTINCT CASE WHEN p IS NOT NULL THEN {
                 id: p.topicId,
                 title: p.name,
                 description: p.description,
                 isCompleted: s2 IS NOT NULL
             } END) AS prerequisites
      `,
      { studentId }
    );

    const data = result.records.map(r => ({
      moduleId: r.get('moduleId'),
      moduleName: r.get('moduleName'),
      isCompleted: r.get('isCompleted'),
      prerequisites: r.get('prerequisites')
    }));

    res.json(data);
  } catch (error) {
    console.error("Detailed progress error:", error);
    res.status(500).json({ error: "Failed to fetch detailed progress" });
  }
});

// ---------------- START SERVER ----------------
const PORT = 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI not found in .env");
  process.exit(1);
}

console.log("Attempting to connect to MongoDB...");
mongoose.connect(MONGO_URI, {
  serverSelectionTimeoutMS: 5000 // Timeout after 5s instead of hanging
})
  .then(() => {
    console.log("MongoDB connected ✅");
    app.listen(PORT, () => console.log(`🔥 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err.message);
    console.log("Starting server anyway for debugging...");
    app.listen(PORT, () => console.log(`🔥 Server running on port ${PORT} (DB DISCONNECTED)`));
  });
