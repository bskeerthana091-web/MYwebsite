import mongoose from "mongoose";

const connectDB = async (DATABASEURL) => {
    try {
        const dboption = {
            dbName: "studentDB"
        };

        await mongoose.connect(DATABASEURL, dboption);

        console.log("MongoDB Connected Successfully");

    } catch (error) {
        console.error("Database connection error:", error.message);
        process.exit(1); // stop app if DB fails
    }
};

export default connectDB;