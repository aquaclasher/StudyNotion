const nodemailer = require('nodemailer');

const mailSender = async (email, title, body) => {
    try {
        const mailUser = (process.env.MAIL_USER || "").trim();
        // Gmail app passwords are sometimes copied with spaces like "abcd efgh ijkl mnop".
        const mailPass = (process.env.MAIL_PASS || "").replace(/\s+/g, "");

        const transporter = nodemailer.createTransport({
            host: process.env.MAIL_HOST,
            port: 587,
            secure: false,
            auth: {
                user: mailUser,
                pass: mailPass
            }
        });

        const info = await transporter.sendMail({
            from: `StudyNotion <${mailUser}>`,
            to: email,
            subject: title,
            html: body
        });

        // console.log('Info of sent mail - ', info);
        return info;
    }
    catch (error) {
        console.log('Error while sending mail (mailSender) - ', email, error.message);
        throw error;
    }
}

module.exports = mailSender;
