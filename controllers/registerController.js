const User  = require('../models/User')
const bcrypt = require('bcryptjs')

const handleNewUser = async (req, res) => {
        try{
            const {username,email,password} = req.body;
            const hashpwd = await bcrypt.hash(password, 12);
            const newUser = new User({username,email,password:hashpwd})
            await newUser.save();
            res.status(200).json(newUser)
        }catch (err){
            console.error(err);
            if(err.name === 'ValidationError'){
                const messages = Object.values(err.errors).map(val => val.message);
                return res.status(400).json({message : messages.join(',')})
            }

            if(err.code === 11000){
                return res.status(400).json({message: "email or username already exists"})
            }

            return res.sendStatus(500)
        }
}

module.exports = {handleNewUser}