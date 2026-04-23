import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    firstName: { 
        type: String, 
        required: [true, "Please enter firstName"],
        trim: true 
     },
     lastName: { 
        type: String, 
        required: [true, "Please enter your lastName"],
        trim: true  
     },
     email: { 
        type: String, 
        required: [true, "Please enter your email"], 
        unique: true 
     },
     password: { 
        type: String, 
        required: [true, "Please enter a password"] 
     },
     role: { 
        type: String, 
        enum: ["user", "admin"], 
        default: "user" 
     }
}, { timestamps: true   });

export default mongoose.model("User", userSchema);