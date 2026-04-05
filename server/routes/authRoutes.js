const express = require('express');
const {
  register,
  login,
  sendOTP,
  otpLogin,
  forgotPassword,
  resetPassword,
  getMe
} = require('../controllers/authController');

const router = express.Router();

const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/otp/send', sendOTP);
router.post('/otp/login', otpLogin);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);
router.get('/me', protect, getMe);


module.exports = router;
