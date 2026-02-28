import mongoose from "mongoose";
import Admin from "./models/adminSchema.js";
import Student from "./models/studentSchema.js";

const DATABASEURL = "mongodb://localhost:27017/studentDB";

const seedData = async () => {
  try {
    await mongoose.connect(DATABASEURL);
    console.log("Connected to database");

    // Clear existing data
    await Admin.deleteMany({});
    await Student.deleteMany({});

    // Create admin user
    const admin = new Admin({
      username: "Keerthana",
      password: "Keer1823",
      email: "keerthana@srms.com",
      fullName: "Keerthana Administrator"
    });
    await admin.save();

    // Create sample students
    const students = [
      {
        name: "John Doe",
        email: "john@student.com",
        password: "student123",
        contact: "1234567890",
        city: "New York"
      },
      {
        name: "Jane Smith",
        email: "jane@student.com", 
        password: "student123",
        contact: "0987654321",
        city: "Los Angeles"
      },
      {
        name: "Mike Johnson",
        email: "mike@student.com",
        password: "student123", 
        contact: "1122334455",
        city: "Chicago"
      }
    ];

    await Student.insertMany(students);

    console.log("Sample data created successfully");
    console.log("Admin login: username: Keerthana, password: Keer1823");
    console.log("Student login: email: john@student.com, password: student123");

    mongoose.connection.close();
  } catch (error) {
    console.error("Error seeding data:", error);
    mongoose.connection.close();
  }
};

seedData();
