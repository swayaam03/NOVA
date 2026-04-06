const nodemailer = require('nodemailer');

const createTransporter = () => {
    // Check if email config exists
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('⚠️ EMAIL_USER or EMAIL_PASS not configured. Email notifications will be simulated.');
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

const transporter = createTransporter();

/**
 * Send an email notification when a mission starts
 * @param {Object} missionData - Data of the started mission 
 */
const sendMissionStartEmail = async (missionData) => {
    const adminEmail = process.env.ADMIN_EMAIL;
    
    if (!transporter) {
        console.log('\n--- simulated email (no SMTP configured) ---');
        console.log(`To: ${adminEmail || 'admin@example.com'}`);
        console.log(`Subject: 🚨 Emergency Mission Started: ${missionData.missionId}`);
        console.log(`Mission Details: Ambulance ${missionData.ambulanceId} is en route from ${missionData.source} to ${missionData.destination}.`);
        console.log('--------------------------------------------\n');
        return true;
    }

    if (!adminEmail) {
        console.warn('⚠️ ADMIN_EMAIL not configured. Cannot send email notification.');
        return false;
    }

    const mailOptions = {
        from: `"NOVA Emergency System" <${process.env.EMAIL_USER}>`,
        to: adminEmail,
        subject: `🚨 Emergency Mission Started: ${missionData.missionId}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
                <div style="background-color: #ef4444; color: white; padding: 20px; text-align: center;">
                    <h2 style="margin: 0;">🚨 Green Corridor Activated</h2>
                    <p style="margin: 5px 0 0 0; opacity: 0.9;">Emergency Mission Tracking System</p>
                </div>
                <div style="padding: 20px; background-color: #f9fafb;">
                    <p style="font-size: 16px; color: #333;">A new emergency mission has been initiated.</p>
                    
                    <div style="background-color: white; padding: 15px; border-radius: 6px; border: 1px solid #e5e7eb; margin: 20px 0;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold; width: 40%;">Mission ID:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #111827; font-weight: bold;">${missionData.missionId}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Ambulance Code:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #ef4444; font-weight: bold;">${missionData.ambulanceId || 'AMB-001'}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Source:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${missionData.source}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Destination:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${missionData.destination}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Green Corridor ETA:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #10b981; font-weight: bold;">${missionData.optimizedETA} mins</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Start Time:</td>
                                <td style="padding: 8px 0; color: #111827;">${new Date().toLocaleTimeString()}</td>
                            </tr>
                        </table>
                    </div>
                    
                    <p style="font-size: 14px; color: #6b7280; text-align: center; margin-top: 30px;">
                        Traffic signals along the route are being automatically optimized.
                    </p>
                </div>
            </div>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Email notification sent for mission ${missionData.missionId}: ${info.messageId}`);
        return true;
    } catch (error) {
        console.error('❌ Error sending mission email:', error.message);
        return false;
    }
};

module.exports = {
    sendMissionStartEmail
};
