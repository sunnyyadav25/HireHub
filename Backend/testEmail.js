
require("dotenv").config();

const sendEmail = require("./utils/sendEmail");

const testEmail = async () => {
    try {
        await sendEmail({
            to: process.env.SMTP_USER,
            subject: "HireHub - SMTP Test",
            text: "Your HireHub email notification system is working!",
            html: `
                <h2>Welcome to HireHub</h2>
                <p>Your email notification system is working successfully.</p>
            `
        });

        console.log("SMTP test completed successfully.");
    } catch (error) {
        console.error("SMTP test failed:", error.message);
    }
};

testEmail();
