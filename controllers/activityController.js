import Activity from "../models/activitySchema.js";
import Admin from "../models/adminSchema.js";
import Student from "../models/studentSchema.js";

// Get all activities
const getActivities = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 50;
    const skip = (page - 1) * limit;
    
    let query = {};
    if (req.query.userType) {
      query.userType = req.query.userType;
    }
    if (req.query.action) {
      query.action = req.query.action.toUpperCase();
    } else {
      // By default, exclude login/logout activities to reduce noise
      query.action = { $nin: ['LOGIN', 'LOGOUT'] };
    }
    
    const total = await Activity.countDocuments(query);
    let activities = await Activity.find(query)
      .populate('userId', 'username name')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);
    
    // If showing login activities, consolidate student logins
    if (req.query.action === 'LOGIN') {
      const consolidatedActivities = [];
      const studentLogins = {};
      
      // Group student logins by student
      activities.forEach(activity => {
        if (activity.userType === 'Student' && activity.userId) {
          const studentId = activity.userId._id.toString();
          if (!studentLogins[studentId]) {
            studentLogins[studentId] = {
              student: activity.userId,
              logins: [],
              firstLogin: activity.timestamp,
              lastLogin: activity.timestamp
            };
          }
          studentLogins[studentId].logins.push(activity.timestamp);
          studentLogins[studentId].firstLogin = new Date(Math.min(
            new Date(studentLogins[studentId].firstLogin),
            new Date(activity.timestamp)
          ));
          studentLogins[studentId].lastLogin = new Date(Math.max(
            new Date(studentLogins[studentId].lastLogin),
            new Date(activity.timestamp)
          ));
        } else {
          // Keep non-student login activities as is
          consolidatedActivities.push(activity);
        }
      });
      
      // Create consolidated login entries for each student
      Object.values(studentLogins).forEach(studentLogin => {
        const consolidatedActivity = {
          _id: `consolidated_${studentLogin.student._id}`,
          action: 'LOGIN',
          userType: 'Student',
          userId: studentLogin.student,
          timestamp: studentLogin.lastLogin,
          description: `Student logged in ${studentLogin.logins.length} times`,
          loginCount: studentLogin.logins.length,
          firstLogin: studentLogin.firstLogin,
          lastLogin: studentLogin.lastLogin,
          isConsolidated: true
        };
        consolidatedActivities.push(consolidatedActivity);
      });
      
      // Sort consolidated activities by last login time
      consolidatedActivities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      activities = consolidatedActivities;
    }
    
    const totalPages = Math.ceil(total / limit);
    
    res.render("activity-log", { 
      activities, 
      page, 
      totalPages,
      userType: req.query.userType || '',
      action: req.query.action || ''
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching activities");
  }
};

// Get activities as JSON for API
const getActivitiesJSON = async (req, res) => {
  try {
    const activities = await Activity.find({})
      .populate('userId', 'username name')
      .sort({ timestamp: -1 })
      .limit(100);
    
    res.json({ success: true, activities });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error fetching activities" });
  }
};

export { getActivities, getActivitiesJSON };
