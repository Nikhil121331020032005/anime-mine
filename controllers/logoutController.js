const User = require('../models/User')


exports.handleLogoutUser = async (req, res) => {
    try{
        const UserId = req.body.id;
    const user = await User.findOne(UserId)
    if(user){
        user.refreshToken='';
        await user.save()
    }

    res.clearCookie('jwt',{
        httpOnly: true,
    });

    res.status(200).json({message:"Logout successfully"})
    }catch (e) {
        console.error(e);
        res.status(500).json({message:"Server Error during Logout"})
    }

}