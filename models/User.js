const mongoose = require('mongoose')


const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true,"username is required"],
        maxlength: 50,
        unique: true,
        trim: true,
        minlength: [5,"username must be at 5 characters"],
    },
    email:{
       type: String,
        required: [true,"email is required"],
        unique: true,
        trim: true,
        lowercase: true,
        match:[/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    password:{
        type: String,
        required: [true,"password is required"]
    },
    refreshToken:{type:String}

    },{timestamps:true})

module.exports = mongoose.model('User',UserSchema)