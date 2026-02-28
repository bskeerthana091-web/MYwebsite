import express from "express";
import session from "express-session";
import route from "./routes/route.js";
import connectDB from "./db/db.js";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const port = 5000;

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ SESSION MIDDLEWARE (PUT HERE ONLY)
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

// Static files
app.use(express.static(path.join(__dirname, "public")));

// View engine
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Database connection
const DATABASEURL = process.env.DATABASEURL || "mongodb+srv://bskeerthana091_db_user:Keerzz1823@mywebapp.tltuic1.mongodb.net/studentDB?appName=Mywebapp";
connectDB(DATABASEURL);

// ROUTES AFTER SESSION
app.use("/", route);

// Start server
app.listen(port, () => {
  console.log(`Server running at: http://localhost:${port}`);
});