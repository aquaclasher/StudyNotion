const Razorpay = require('razorpay');
require('dotenv').config();

exports.instance = (process.env.RAZORPAY_KEY && process.env.RAZORPAY_SECRET) ? 
  new Razorpay({
    key_id: process.env.RAZORPAY_KEY,
    key_secret: process.env.RAZORPAY_SECRET
  }) : 
  null;