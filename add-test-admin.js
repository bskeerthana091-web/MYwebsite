import mongoose from "mongoose";
import Admin from "./models/adminSchema.js";

const DATABASEURL = process.env.DATABASEURL || "mongodb+srv://bskeerthana091_db_user:Keerzz1823@mywebapp.tltuic1.mongodb.net/studentDB?appName=Mywebapp";

const addTestAdmin = async () => {
  try {
    await mongoose.connect(DATABASEURL);
    console.log("Connected to database");

    // Clear existing admins
    await Admin.deleteMany({});
    console.log("Cleared existing admins");

    // Create test admin
    const admin = new Admin({
      username: "admin",
      password: "admin123",
      email: "admin@srms.com",
      fullName: "System Administrator"
    });
    await admin.save();

    console.log("Test admin created successfully");
    console.log("Admin login credentials:");
    console.log("- Username: admin");
    console.log("- Password: admin123");

    mongoose.connection.close();
  } catch (error) {
    console.error("Error adding test admin:", error);
    mongoose.connection.close();
  }
};

addTestAdmin();
