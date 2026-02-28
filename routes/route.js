import express from "express";
import { home } from "../controllers/home.js";
import { adminLogin, studentLogin, logout, checkAuth, getSavedLoginInfo } from "../controllers/authController.js";
import { adminLoginPage } from "../controllers/adminLoginController.js";
import { studentLoginPage } from "../controllers/studentLoginController.js";
import { getActivities } from "../controllers/activityController.js";
import { adminDashboard, manageStudents, createStudent, updateStudent, deleteStudent } from "../controllers/adminController.js";
import { studentDashboard, studentProfile } from "../controllers/studentController.js";

const router = express.Router();

// Welcome page
router.get("/", home);
router.get("/welcome", home);

// Login pages
router.get("/admin/login", adminLoginPage);
router.get("/student/login", studentLoginPage);

// Authentication routes
router.post("/admin/login", adminLogin);
router.post("/student/login", studentLogin);
router.post("/logout", logout);
router.get("/api/saved-login/:email", getSavedLoginInfo);

// Admin routes
router.get("/admin/dashboard", checkAuth, adminDashboard);
router.get("/admin/students", checkAuth, manageStudents);
router.post("/admin/students", checkAuth, createStudent);
router.put("/admin/students/:id", checkAuth, updateStudent);
router.delete("/admin/students/:id", checkAuth, deleteStudent);

// Student routes
router.get("/student/dashboard", checkAuth, studentDashboard);
router.get("/student/profile", checkAuth, studentProfile);

// Activity log route
router.get("/activity-log", getActivities);

export default router;
