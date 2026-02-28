import mongoose from "mongoose";
import Student from "./models/studentSchema.js";

const DATABASEURL = "mongodb://localhost:27017/studentDB";

const checkLatestStudent = async () => {
  try {
    await mongoose.connect(DATABASEURL);
    console.log("Connected to database");

    // Get the most recently created student
    const latestStudent = await Student.findOne().sort({ createdAt: -1 });
    
    if (latestStudent) {
      console.log(`\n📊 Latest Student Created:`);
      console.log(`👤 Name: ${latestStudent.name}`);
      console.log(`📧 Email: ${latestStudent.email}`);
      console.log(`📅 Created: ${latestStudent.createdAt ? latestStudent.createdAt.toLocaleString() : 'Unknown'}`);
      
      const hasAttendance = !!(latestStudent.attendance && latestStudent.attendance.presentDays > 0);
      const hasResults = !!(latestStudent.results && latestStudent.results.length > 0);
      const hasFees = !!(latestStudent.fees && latestStudent.fees.totalFee > 0);
      const hasAssignments = !!(latestStudent.assignments && latestStudent.assignments.length > 0);
      
      console.log(`\n📋 Quick Access Data Status:`);
      console.log(`📊 Attendance: ${hasAttendance ? '✅ YES' : '❌ NO'}`);
      console.log(`📚 Results: ${hasResults ? '✅ YES' : '❌ NO'}`);
      console.log(`💰 Fees: ${hasFees ? '✅ YES' : '❌ NO'}`);
      console.log(`📝 Assignments: ${hasAssignments ? '✅ YES' : '❌ NO'}`);
      
      if (hasAttendance) {
        const attendancePercentage = ((latestStudent.attendance.presentDays / latestStudent.attendance.totalDays) * 100).toFixed(1);
        console.log(`   📈 Attendance: ${attendancePercentage}% (${latestStudent.attendance.presentDays}/${latestStudent.attendance.totalDays})`);
      }
      
      if (hasResults) {
        console.log(`   📈 Results: ${latestStudent.results.length} subjects`);
        latestStudent.results.slice(0, 3).forEach(r => {
          console.log(`      - ${r.subject}: ${r.marks}% (${r.grade})`);
        });
      }
      
      if (hasFees) {
        const paidPercentage = ((latestStudent.fees.paidAmount / latestStudent.fees.totalFee) * 100).toFixed(1);
        console.log(`   💰 Fees: ${paidPercentage}% paid (₹${latestStudent.fees.paidAmount.toLocaleString()})`);
      }
      
      if (hasAssignments) {
        const submitted = latestStudent.assignments.filter(a => a.status === 'Submitted').length;
        const pending = latestStudent.assignments.filter(a => a.status === 'Pending').length;
        const late = latestStudent.assignments.filter(a => a.status === 'Late').length;
        console.log(`   📝 Assignments: ${latestStudent.assignments.length} total (${submitted} submitted, ${pending} pending, ${late} late)`);
      }
      
      if (!hasAttendance || !hasResults || !hasFees || !hasAssignments) {
        console.log(`\n❌ ISSUE: Latest student is missing auto-generated data!`);
        console.log(`🔧 This confirms the auto-generation is NOT working through the admin panel.`);
      } else {
        console.log(`\n✅ SUCCESS: Latest student has auto-generated data!`);
      }
    } else {
      console.log(`❌ No students found in database`);
    }
    
    mongoose.connection.close();
  } catch (error) {
    console.error("Error checking latest student:", error);
    mongoose.connection.close();
  }
};

checkLatestStudent();
