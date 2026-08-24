const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.sendStatus(401)
    const token = authHeader.split(' ')[1];
    try{
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN);
         req.user = decoded;
            next()
    } catch (error) {
        console.error(error)
        return res.sendStatus(403)
    }
}

module.exports = authMiddleware;