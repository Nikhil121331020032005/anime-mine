const jwt = require('jsonwebtoken');
require('dotenv').config();
const User = require('../models/User')

const handleRefreshToken = async (req,res) => {
    const cookies = req.cookies;
    if(!cookies?.jwt){
        return res.sendStatus(401);
    }
    const refreshToken = cookies.jwt
    const user = await User.findOne({refreshToken})
    if(!user){
        return res.sendStatus(403);
    }
    try{
        const decoded = jwt.verify(refreshToken,process.env.REFRESH_TOKEN);
        if(user._id.toString() !== decoded.id){
            return res.sendStatus(403);
        }
        const newAccessToken = jwt.sign(
            { id: user._id, username: user.username },
            process.env.ACCESS_TOKEN,
            { expiresIn: '15m' }
        );

        return res.status(200).json({accessToken: newAccessToken});
    }catch (err){
        console.error(err)
        return res.sendStatus(403)
    }
}

module.exports = {handleRefreshToken}