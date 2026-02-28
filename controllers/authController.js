import Admin from "../models/adminSchema.js";
import Student from "../models/studentSchema.js";
import Activity from "../models/activitySchema.js";

// Admin Login
const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const admin = await Admin.findOne({ username });
    if (!admin || admin.password !== password) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    
    req.session.adminId = admin._id;
    req.session.userType = 'admin';
    
    // Log activity
    await Activity.create({
      userId: admin._id,
      userType: 'Admin',
      action: 'LOGIN',
      description: `Admin ${admin.username} logged in`,
      ipAddress: req.ip
    });
    
    res.json({ success: true, message: "Login successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Login failed" });
  }
};

// Student Login
const studentLogin = async (req, res) => {
  try {
    const { name, email } = req.body;
    
    console.log("Student login attempt:");
    console.log("Received data:", { name, email });
    
    const student = await Student.findOne({ email });
    console.log("Found student:", student ? student.name : "Not found");
    
    if (!student || student.name !== name) {
      console.log("Login failed - invalid credentials");
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    
    req.session.studentId = student._id;
    req.session.userType = 'student';
    
    // Save login information for auto-fill
    await Student.findByIdAndUpdate(student._id, {
      loginInfo: {
        savedEmail: student.email,
        savedName: student.name,
        lastLogin: new Date(),
        autoSaveEnabled: true
      }
    });
    
    // Log activity
    await Activity.create({
      userId: student._id,
      userType: 'Student',
      action: 'LOGIN',
      description: `Student ${student.name} logged in`,
      ipAddress: req.ip
    });
    
    console.log("Login successful for:", student.name);
    res.json({ success: true, message: "Login successful" });
  } catch (error) {
    console.error("Student login error:", error);
    res.status(500).json({ success: false, message: "Login failed" });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    let activityData = {
      action: 'LOGOUT',
      description: 'User logged out',
      ipAddress: req.ip
    };
    
    if (req.session.adminId) {
      activityData.userId = req.session.adminId;
      activityData.userType = 'Admin';
      const admin = await Admin.findById(req.session.adminId);
      activityData.description = `Admin ${admin.username} logged out`;
    } else if (req.session.studentId) {
      activityData.userId = req.session.studentId;
      activityData.userType = 'Student';
      const student = await Student.findById(req.session.studentId);
      activityData.description = `Student ${student.name} logged out`;
    }
    
    if (activityData.userId) {
      await Activity.create(activityData);
    }
    
    req.session.destroy();
    res.json({ success: true, message: "Logout successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Logout failed" });
  }
};

// Check authentication
const checkAuth = (req, res, next) => {
  if (req.session.adminId || req.session.studentId) {
    next();
  } else {
    res.status(401).json({ success: false, message: "Not authenticated" });
  }
};

// Get saved login info for auto-fill
const getSavedLoginInfo = async (req, res) => {
  try {
    const { email } = req.params;
    
    const student = await Student.findOne({ 
      email: email,
      'loginInfo.autoSaveEnabled': true 
    });
    
    if (student && student.loginInfo) {
      res.json({
        success: true,
        savedInfo: {
          email: student.loginInfo.savedEmail,
          name: student.loginInfo.savedName,
          lastLogin: student.loginInfo.lastLogin
        }
      });
    } else {
      res.json({ success: false, message: "No saved login info found" });
    }
  } catch (error) {
    console.error("Error getting saved login info:", error);
    res.status(500).json({ success: false, message: "Error retrieving saved info" });
  }
};

export { adminLogin, studentLogin, logout, checkAuth, getSavedLoginInfo };
