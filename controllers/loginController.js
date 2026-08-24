const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');


dotenv.config();

const handleLoginUser = async (req, res) => {
    try{
          const {username,password} = req.body;
          const user = await User.findOne({username})
            if(!user){
                return res.status(400).json({"message":"invalid username"})
            }

            const isMatch = await bcrypt.compare(password,user.password)
            if(!isMatch){
                return res.status(400).json({"message":"invalid password"})
            }
            const accessToken = jwt.sign(
            {id: user._id,username:user.username},
            process.env.ACCESS_TOKEN,
            {expiresIn: '15m'}
        )

        const refreshToken = jwt.sign(
            {id: user._id},
            process.env.REFRESH_TOKEN,
            {expiresIn: '30d'}
        )

        res.cookie('jwt',refreshToken,{
            httpOnly:true,
            sameSite: 'lax',
            maxAge:30*24*60*60*1000})

        user.refreshToken = refreshToken
        await user.save();

        res.status(200).json({"message":'login succesfull',accessToken});

    }catch(err){
        console.error(err)
        return res.sendStatus(500)
    }

}

module.exports = {handleLoginUser}