const mongoose = require('mongoose');
const OTP_EXPIRY_SECONDS = 5 * 60;

const OTPSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        // Pass function reference so Mongoose evaluates current time per document.
        default: Date.now,
        expires: OTP_EXPIRY_SECONDS,
    }

});

module.exports = mongoose.model('OTP', OTPSchema);
