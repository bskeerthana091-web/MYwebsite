import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    trim: true
  },
  contact: {
    type: String,
    required: true,
    trim: true
  },
  city: {
    type: String,
    required: true,
    trim: true
  },
  attendance: {
    presentDays: { type: Number, default: 0 },
    totalDays: { type: Number, default: 0 }
  },
  results: [{
    subject: { type: String, required: true },
    marks: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    grade: { type: String, required: true }
  }],
  fees: {
    totalFee: { type: Number, default: 60000 },
    paidAmount: { type: Number, default: 0 },
    pendingAmount: { type: Number, default: 60000 },
    lastPaymentDate: { type: Date },
    paymentHistory: [{
      amount: { type: Number, required: true },
      date: { type: Date, default: Date.now },
      method: { type: String, default: 'Cash' }
    }]
  },
  assignments: [{
    title: { type: String, required: true },
    description: { type: String },
    dueDate: { type: Date, required: true },
    submittedDate: { type: Date },
    status: { type: String, enum: ['Pending', 'Submitted', 'Late'], default: 'Pending' },
    marks: { type: Number }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Student = mongoose.model("Student", studentSchema);

export default Student;
