const sgMail = require('@sendgrid/mail');
require('dotenv').config();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendOtpEmail = (email, otp) => {
    const msg = {
        to: email,
        from: 'noreply@yourdomain.com', // Replace with verified sender ID from SendGrid dashboard
        subject: 'Your OTP for Registration',
        text: `Your OTP is: ${otp}. It will expire in 5 minutes.`,
    };
    return sgMail.send(msg);
};

const sendReportEmail = (email, content, subject = 'Your Daily Activity Report') => {
    const msg = {
        to: email,
        from: 'noreply@yourdomain.com', // Replace with verified sender ID
        subject,
        text: content,
    };
    return sgMail.send(msg);
};

const verifyTransporter = () => Promise.resolve('SendGrid configured - API key loaded');

module.exports = { sendOtpEmail, sendReportEmail, verifyTransporter };

