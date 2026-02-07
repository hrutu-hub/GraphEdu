// backend/server.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import neo4j from 'neo4j-driver';
import authRoutes from "./routes/auth.js";
import compilerRoutes from "./routes/compiler.js";
import User from "./models/user.js";



dotenv.config();


const app = express();
const driver = neo4j.driver(
  'neo4j://127.0.0.1:7687',      // your Neo4j host
  neo4j.auth.basic('neo4j', 'hrutu2005')  // your Neo4j username & password
);

const neoSession = driver.session({ database: "neo4j" });

// ---------------- MIDDLEWARES ----------------
app.use(cors());
app.use(express.json()); // parse JSON request body

// ---------------- ROUTES ----------------
app.use("/api/auth", authRoutes);
app.use("/api/compile", compilerRoutes);


// ✅ GET ALL STUDENTS
app.get("/api/students", async (req, res) => {
  console.log("GET /api/students called");
  try {
    if (mongoose.connection.readyState !== 1) {
      console.error("MongoDB not connected. State:", mongoose.connection.readyState);
      return res.status(503).json({ msg: "Database not ready", state: mongoose.connection.readyState });
    }
    const students = await User.find({ role: "student" }).select("-password");
    console.log(`Found ${students.length} students total`);
    res.json(students);
  } catch (err) {
    console.error("Error fetching students:", err);
    res.status(500).json({ msg: "Error fetching students", error: err.message, stack: err.stack });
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

app.get("/api/course/:courseId/score/:studentId", async (req, res) => {
  const { courseId, studentId } = req.params;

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
      return res.json({ totalTopics: 0, completedTopics: 0, graphScore: 0 });
    }

    const record = result.records[0].toObject();
    res.json(record);
  } catch (error) {
    console.error("Neo4j query error:", error);
    res.status(500).json({ error: "Neo4j query failed" });
  }
});

// ---------------- MONGODB CONNECTION ----------------
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("❌ MONGO_URI not found in .env");
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB connected ✅"))
  .catch(err => console.error("MongoDB connection error:", err));

// ---------------- START SERVER ----------------
const PORT = process.env.PORT || 5000;
driver.verifyConnectivity()
  .then(() => console.log("✅ Neo4j connected successfully"))
  .catch(err => console.error("❌ Neo4j connection failed:", err));

app.listen(PORT, () => console.log(`🔥 Server running on port ${PORT}`));
