import express from "express";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const port = 5001;

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Session middleware
app.use(session({
  secret: 'student-management-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,        // keep false for localhost
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// Test route to check session
app.get("/test-session", (req, res) => {
  console.log("Session data:", req.session);
  res.json({
    session: req.session,
    adminId: req.session.adminId,
    studentId: req.session.studentId,
    userType: req.session.userType
  });
});

// Start server
app.listen(port, () => {
  console.log(`Test server running at: http://localhost:${port}`);
});
