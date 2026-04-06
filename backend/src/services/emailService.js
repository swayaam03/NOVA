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

/**
 * Send an email notification when a mission is completed
 * @param {Object} missionData - Data of the completed mission
 */
const sendMissionCompletionEmail = async (missionData) => {
    const adminEmail = process.env.ADMIN_EMAIL;

    if (!transporter) {
        console.log('\n--- simulated email (no SMTP configured) ---');
        console.log(`To: ${adminEmail || 'admin@example.com'}`);
        console.log(`Subject: ✅ Emergency Mission Completed: ${missionData.missionId}`);
        console.log(`Mission Details: Ambulance ${missionData.ambulanceId} completed route from ${missionData.source} to ${missionData.destination}.`);
        console.log(`Time Taken: ${missionData.timeTaken} mins | Time Saved: ${missionData.timeSaved} mins | Signals Cleared: ${missionData.signalsCleared}`);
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
        subject: `✅ Emergency Mission Completed: ${missionData.missionId}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
                <div style="background-color: #10b981; color: white; padding: 20px; text-align: center;">
                    <h2 style="margin: 0;">✅ Mission Completed</h2>
                    <p style="margin: 5px 0 0 0; opacity: 0.9;">Emergency Mission Tracking System</p>
                </div>
                <div style="padding: 20px; background-color: #f9fafb;">
                    <p style="font-size: 16px; color: #333;">An emergency mission has been successfully completed.</p>
                    
                    <div style="background-color: white; padding: 15px; border-radius: 6px; border: 1px solid #e5e7eb; margin: 20px 0;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold; width: 40%;">Mission ID:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #111827; font-weight: bold;">${missionData.missionId}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Ambulance Code:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #10b981; font-weight: bold;">${missionData.ambulanceId || 'AMB-001'}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Route:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${missionData.source} → ${missionData.destination}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Distance:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #111827;">${missionData.distance || 0} km</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Time Taken:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #111827; font-weight: bold;">${missionData.timeTaken || 0} mins</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Time Saved:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #10b981; font-weight: bold;">${missionData.timeSaved || 0} mins</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-weight: bold;">Signals Cleared:</td>
                                <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #3b82f6; font-weight: bold;">${missionData.signalsCleared || 0}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Completed At:</td>
                                <td style="padding: 8px 0; color: #111827;">${new Date().toLocaleTimeString()}</td>
                            </tr>
                        </table>
                    </div>

                    <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 6px; padding: 12px; text-align: center; margin-top: 10px;">
                        <span style="font-size: 18px; font-weight: bold; color: #059669;">⏱ ${missionData.timeSaved || 0} minutes saved</span>
                        <p style="font-size: 12px; color: #6b7280; margin: 5px 0 0 0;">compared to normal traffic routing</p>
                    </div>
                    
                    <p style="font-size: 14px; color: #6b7280; text-align: center; margin-top: 30px;">
                        All traffic signals have been restored to normal operations.
                    </p>
                </div>
            </div>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Completion email sent for mission ${missionData.missionId}: ${info.messageId}`);
        return true;
    } catch (error) {
        console.error('❌ Error sending completion email:', error.message);
        return false;
    }
};

/**
 * Send email notification to admin when a new ambulance request is created.
 */
const sendAmbulanceRequestEmail = async (request) => {
    const transporter = createTransporter();
    const adminEmail = process.env.ADMIN_EMAIL;

    const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #DC2626, #F97316); padding: 28px 32px; text-align: center;">
            <h1 style="color: #fff; margin: 0; font-size: 22px;">🚨 New Ambulance Request</h1>
            <p style="color: rgba(255,255,255,0.85); margin: 6px 0 0; font-size: 13px;">A civilian has requested emergency assistance</p>
        </div>
        <div style="padding: 28px 32px; background: #fff;">
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-size: 13px; font-weight: 600;">Request ID</td>
                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; color: #111827; font-size: 14px; font-weight: 700; text-align: right;">${request.requestId}</td>
                </tr>
                <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-size: 13px; font-weight: 600;">Patient Name</td>
                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; color: #111827; font-size: 14px; font-weight: 700; text-align: right;">${request.patientName}</td>
                </tr>
                <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; font-size: 13px; font-weight: 600;">Illness</td>
                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6; color: #DC2626; font-size: 14px; font-weight: 700; text-align: right;">${request.illness}</td>
                </tr>
                <tr>
                    <td style="padding: 12px 0; color: #6b7280; font-size: 13px; font-weight: 600;">Hospital</td>
                    <td style="padding: 12px 0; color: #111827; font-size: 14px; font-weight: 700; text-align: right;">${request.hospital}</td>
                </tr>
            </table>
        </div>
        <div style="padding: 16px 32px; background: #FEF2F2; border-top: 1px solid #FECACA; text-align: center;">
            <p style="margin: 0; font-size: 12px; color: #991B1B;">Awaiting ambulance dispatch • NOVA Emergency System</p>
        </div>
    </div>`;

    if (!transporter) {
        console.log('───── SIMULATED AMBULANCE REQUEST EMAIL ─────');
        console.log(`To: ${adminEmail || 'admin@nova.com'}`);
        console.log(`Subject: 🚨 New Ambulance Request - ${request.requestId}`);
        console.log(`Patient: ${request.patientName} | Illness: ${request.illness} | Hospital: ${request.hospital}`);
        console.log('──────────────────────────────────────────────');
        return true;
    }

    try {
        await transporter.sendMail({
            from: `"NOVA Emergency" <${process.env.EMAIL_USER}>`,
            to: adminEmail,
            subject: `🚨 New Ambulance Request - ${request.requestId}`,
            html: htmlContent
        });
        console.log(`[Email] Request notification sent for ${request.requestId}`);
        return true;
    } catch (error) {
        console.error('[Email] Error sending request notification:', error.message);
        return false;
    }
};

module.exports = {
    sendMissionStartEmail,
    sendMissionCompletionEmail,
    sendAmbulanceRequestEmail
};

