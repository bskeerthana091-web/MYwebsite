import mongoose from "mongoose";
import Student from "./models/studentSchema.js";

const DATABASEURL = "mongodb://localhost:27017/studentDB";

const fixLavanyaData = async () => {
  try {
    await mongoose.connect(DATABASEURL);
    console.log("Connected to database");

    // Find Lavanya K student
    const lavanya = await Student.findOne({ email: "lava123@gmail.com" });
    
    if (lavanya) {
      console.log("Found Lavanya K, generating data...");
      
      // Generate random data for Lavanya
      const totalDays = 110;
      const attendancePercentage = Math.floor(Math.random() * 31) + 65; // 65-95%
      const presentDays = Math.floor((attendancePercentage / 100) * totalDays);
      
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
      
      // Random fee payment between 20% and 80%
      const totalFee = 60000;
      const paymentPercentage = Math.floor(Math.random() * 41) + 20; // 20-60%
      const paidAmount = Math.floor((paymentPercentage / 100) * totalFee);
      const pendingAmount = totalFee - paidAmount;
      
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
      
      // Update Lavanya with generated data
      await Student.findByIdAndUpdate(lavanya._id, {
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

      console.log("✅ Lavanya K data generated successfully!");
      console.log(`📊 Attendance: ${attendancePercentage}%`);
      console.log(`📚 Results: ${results.length} subjects`);
      console.log(`💰 Fees: ${paymentPercentage}% paid (₹${paidAmount.toLocaleString()})`);
      console.log(`📝 Assignments: ${assignments.filter(a => a.status === 'Submitted').length} submitted, ${assignments.filter(a => a.status === 'Pending').length} pending, ${assignments.filter(a => a.status === 'Late').length} late`);
      console.log(`🔑 Login: lava123@gmail.com / temp123`);
      
    } else {
      console.log("❌ Lavanya K student not found");
    }
    
    mongoose.connection.close();
  } catch (error) {
    console.error("Error fixing Lavanya data:", error);
    mongoose.connection.close();
  }
};

fixLavanyaData();
