import Student from "../models/studentSchema.js";
import Activity from "../models/activitySchema.js";
import Admin from "../models/adminSchema.js";

// Helper function to log activities
const logActivity = async (userId, userType, action, description, ipAddress) => {
  try {
    await Activity.create({
      userId,
      userType,
      action,
      description,
      ipAddress
    });
  } catch (error) {
    console.error("Error logging activity:", error);
  }
};

// Admin Dashboard
const adminDashboard = async (req, res) => {
  try {
    console.log("Admin Dashboard - session data:", req.session);
    
    // Restore authentication check
    if (!req.session.adminId) {
      console.log("No admin session found, redirecting to home");
      return res.redirect('/');
    }

    console.log("Admin authenticated, proceeding...");
    const admin = await Admin.findById(req.session.adminId);
    
    // Get statistics
    const totalStudents = await Student.countDocuments();
    const totalActivities = await Activity.countDocuments();
    const recentActivities = await Activity.find()
      .populate('userId', 'username name')
      .sort({ timestamp: -1 })
      .limit(5);
    
    res.render("admin-dashboard", { 
      admin, 
      totalStudents, 
      totalActivities, 
      recentActivities 
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error loading admin dashboard");
  }
};

// Student Management
const manageStudents = async (req, res) => {
  try {
    console.log("Manage Students - session data:", req.session);
    
    // Restore authentication check
    if (!req.session.adminId) {
      console.log("No admin session found for manage students, redirecting to home");
      return res.redirect('/');
    }

    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;
    
    console.log("Manage students - search:", search, "page:", page);
    
    let query = {};
    if (search) {
      const regex = new RegExp(search, "i");
      query = {
        $or: [
          { name: regex },
          { email: regex },
          { city: regex },
          { contact: regex }
        ]
      };
    }
    
    const total = await Student.countDocuments(query);
    console.log("Total students found:", total);
    
    const students = await Student.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    console.log("Students array length:", students.length);
    students.forEach((student, index) => {
      console.log(`${index + 1}. ${student.name} - ${student.email}`);
    });
    
    const totalPages = Math.ceil(total / limit);
    
    res.render("manage-students", { 
      students, 
      search, 
      page, 
      totalPages 
    });
  } catch (error) {
    console.error("Error in manageStudents:", error);
    res.status(500).send("Error loading student management");
  }
};

// Create Student
const createStudent = async (req, res) => {
  try {
    console.log("🔍 CREATE STUDENT - Starting creation process");
    
    if (!req.session.adminId && !req.session.studentId) {
      console.log("❌ CREATE STUDENT - No session found");
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Only allow admin access
    if (!req.session.adminId) {
      console.log("❌ CREATE STUDENT - Not admin");
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { name, email, contact, city } = req.body;
    console.log(`📝 CREATE STUDENT - Form data:`, { name, email, contact, city });
    
    // Generate random data for new student
    console.log("🎲 CREATE STUDENT - Starting auto-generation...");
    const totalDays = 110;
    const attendancePercentage = Math.floor(Math.random() * 31) + 65; // 65-95%
    const presentDays = Math.floor((attendancePercentage / 100) * totalDays);
    console.log(`📊 CREATE STUDENT - Generated attendance: ${attendancePercentage}% (${presentDays}/${totalDays})`);
    
    // Random results for 5-6 subjects
    const subjects = ["Mathematics", "Physics", "Computer Science", "Chemistry", "Biology", "English", "History"];
    const numSubjects = Math.floor(Math.random() * 2) + 5; // 5-6 subjects
    const selectedSubjects = subjects.sort(() => 0.5 - Math.random()).slice(0, numSubjects);
    
    const results = selectedSubjects.map(subject => {
      const marks = Math.floor(Math.random() * 35) + 65; // 65-100
      let grade;
      if (marks >= 90) grade = "A+";
      else if (marks >= 85) grade = "A";
      else if (marks >= 80) grade = "B+";
      else if (marks >= 75) grade = "B";
      else if (marks >= 70) grade = "C+";
      else if (marks >= 65) grade = "C";
      else grade = "D";
      
      return {
        subject,
        marks,
        totalMarks: 100,
        grade
      };
    });
    console.log(`📚 CREATE STUDENT - Generated ${results.length} subjects`);
    
    // Random fee payment between 20% and 80%
    const totalFee = 60000;
    const paymentPercentage = Math.floor(Math.random() * 41) + 20; // 20-60%
    const paidAmount = Math.floor((paymentPercentage / 100) * totalFee);
    const pendingAmount = totalFee - paidAmount;
    console.log(`💰 CREATE STUDENT - Generated fees: ${paymentPercentage}% paid (₹${paidAmount})`);
    
    // Generate payment history
    const paymentHistory = [];
    if (paidAmount > 0) {
      const numPayments = Math.floor(Math.random() * 3) + 1; // 1-3 payments
      let remainingPaid = paidAmount;
      
      for (let i = 0; i < numPayments && remainingPaid > 0; i++) {
        const paymentAmount = Math.min(
          Math.floor(Math.random() * (remainingPaid / (numPayments - i)) * 2) + 1,
          remainingPaid
        );
        
        paymentHistory.push({
          amount: paymentAmount,
          date: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
          method: Math.random() > 0.5 ? "Bank Transfer" : "Cash"
        });
        
        remainingPaid -= paymentAmount;
      }
    }
    
    // Random assignments (4-5 assignments)
    const numAssignments = Math.floor(Math.random() * 2) + 4; // 4-5 assignments
    const assignmentTypes = [
      { title: "Mathematics Assignment", description: "Complete problem sets" },
      { title: "Physics Lab Report", description: "Experimental report" },
      { title: "Computer Science Project", description: "Programming project" },
      { title: "Chemistry Assignment", description: "Chemical problems" },
      { title: "Biology Worksheet", description: "Biology exercises" },
      { title: "English Essay", description: "Essay writing" },
      { title: "History Research", description: "Historical research" }
    ];
    
    const assignments = [];
    for (let i = 0; i < numAssignments; i++) {
      const assignmentType = assignmentTypes[Math.floor(Math.random() * assignmentTypes.length)];
      const dueDate = new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000);
      
      const statusRandom = Math.random();
      let status, submittedDate, marks;
      
      if (statusRandom < 0.3) {
        status = "Submitted";
        submittedDate = new Date(dueDate.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000);
        marks = Math.floor(Math.random() * 6) + 15;
      } else if (statusRandom < 0.4) {
        status = "Late";
        submittedDate = new Date(dueDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000);
        marks = Math.floor(Math.random() * 5) + 12;
      } else {
        status = "Pending";
        submittedDate = null;
        marks = null;
      }
      
      assignments.push({
        title: `${assignmentType.title} #${i + 1}`,
        description: assignmentType.description,
        dueDate,
        submittedDate,
        status,
        marks
      });
    }
    console.log(`📝 CREATE STUDENT - Generated ${assignments.length} assignments`);
    
    console.log("💾 CREATE STUDENT - Creating student object with all data...");
    const student = new Student({
      name,
      email,
      contact,
      city,
      password: "temp123",
      attendance: { presentDays, totalDays },
      results,
      fees: {
        totalFee,
        paidAmount,
        pendingAmount,
        lastPaymentDate: paymentHistory.length > 0 ? paymentHistory[paymentHistory.length - 1].date : null,
        paymentHistory
      },
      assignments
    });
    
    console.log("💾 CREATE STUDENT - Saving student to database...");
    await student.save();
    console.log("✅ CREATE STUDENT - Student saved successfully!");
    
    // Log activity
    await logActivity(
      req.session.adminId,
      'Admin',
      'CREATE',
      `Created student ${name}`,
      req.ip
    );
    
    console.log("📤 CREATE STUDENT - Sending success response");
    res.json({ success: true, message: "Student created successfully" });
  } catch (error) {
    console.error("❌ CREATE STUDENT - Error:", error);
    res.status(500).json({ success: false, message: "Error creating student" });
  }
};

// Update Student
const updateStudent = async (req, res) => {
  try {
    if (!req.session.adminId && !req.session.studentId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Only allow admin access
    if (!req.session.adminId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { id } = req.params;
    const { name, email, contact, city } = req.body;
    
    const student = await Student.findByIdAndUpdate(id, {
      name,
      email,
      contact,
      city
    }, { new: true });
    
    // Log activity
    await logActivity(
      req.session.adminId,
      'Admin',
      'EDIT',
      `Updated student ${name}`,
      req.ip
    );
    
    res.json({ success: true, message: "Student updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error updating student" });
  }
};

// Delete Student
const deleteStudent = async (req, res) => {
  try {
    if (!req.session.adminId && !req.session.studentId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Only allow admin access
    if (!req.session.adminId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { id } = req.params;
    
    const student = await Student.findByIdAndDelete(id);
    
    // Log activity
    await logActivity(
      req.session.adminId,
      'Admin',
      'DELETE',
      `Deleted student ${student.name}`,
      req.ip
    );
    
    res.json({ success: true, message: "Student deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error deleting student" });
  }
};

export { adminDashboard, manageStudents, createStudent, updateStudent, deleteStudent };
