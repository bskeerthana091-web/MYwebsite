import mongoose from "mongoose";
import Student from "./models/studentSchema.js";

const DATABASEURL = process.env.DATABASEURL || "mongodb+srv://bskeerthana091_db_user:Keerzz1823@mywebapp.tltuic1.mongodb.net/studentDB?appName=Mywebapp";

const addTestStudents = async () => {
  try {
    await mongoose.connect(DATABASEURL);
    console.log("Connected to database");

    // Clear existing students
    await Student.deleteMany({});
    console.log("Cleared existing students");

    // Create test students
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
    console.log("Test students created successfully");
    console.log("Student login credentials:");
    console.log("- Name: John Doe, Email: john@student.com");
    console.log("- Name: Jane Smith, Email: jane@student.com");
    console.log("- Name: Mike Johnson, Email: mike@student.com");

    mongoose.connection.close();
  } catch (error) {
    console.error("Error adding test students:", error);
    mongoose.connection.close();
  }
};

addTestStudents();
