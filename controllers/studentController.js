import Student from "../models/studentSchema.js";
import Activity from "../models/activitySchema.js";

// Student Dashboard
const studentDashboard = async (req, res) => {
  try {
    console.log("Student dashboard - session data:", {
      studentId: req.session.studentId,
      userType: req.session.userType
    });

    if (!req.session.studentId) {
      console.log("No studentId in session, redirecting to home");
      return res.redirect('/');
    }

    const student = await Student.findById(req.session.studentId);
    console.log("Found student:", student ? student.name : "Not found");
    
    if (!student) {
      console.log("Student not found in database");
      return res.redirect('/');
    }
    
    // Get student's recent activities
    const recentActivities = await Activity.find({
      userId: req.session.studentId,
      userType: 'Student'
    }).sort({ timestamp: -1 }).limit(5);
    
    console.log("Rendering student dashboard for:", student.name);
    res.render("student-dashboard", { 
      student, 
      recentActivities 
    });
  } catch (error) {
    console.error("Student dashboard error:", error);
    res.status(500).send("Error loading student dashboard");
  }
};

// Student Profile
const studentProfile = async (req, res) => {
  try {
    if (!req.session.studentId) {
      return res.redirect('/');
    }

    const student = await Student.findById(req.session.studentId);
    res.render("student-profile", { student });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error loading student profile");
  }
};

export { studentDashboard, studentProfile };
