const express = require('express')
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware')

const { handleNewUser } = require('../controllers/registerController');
const { handleLoginUser } = require('../controllers/loginController');
const { handleRefreshToken } = require('../controllers/refreshTokenController');
const {handleLogoutUser} = require('../controllers/logoutController');

router.post('/register', handleNewUser);
router.post('/login', handleLoginUser);
router.post('/refresh', handleRefreshToken);
router.post('/logout',authMiddleware,handleLogoutUser);

module.exports = router