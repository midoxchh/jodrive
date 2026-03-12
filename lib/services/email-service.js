import nodemailer from 'nodemailer';
import { env, isSmtpConfigured } from '@/lib/env';
let transporter = null;
function getTransporter() {
    if (!isSmtpConfigured())
        return null;
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: env.smtpHost,
            port: env.smtpPort,
            secure: env.smtpPort === 465,
            auth: {
                user: env.smtpUser,
                pass: env.smtpPass
            }
        });
    }
    return transporter;
}
export async function sendEmail(message) {
    const tx = getTransporter();
    if (!tx) {
        console.log('[EMAIL MOCK]', {
            from: env.smtpFrom,
            ...message
        });
        return;
    }
    await tx.sendMail({
        from: env.smtpFrom,
        ...message
    });
}
export async function sendAdminNewDriverApplicationEmail(driver) {
    const subject = `New driver application: ${driver.fullName}`;
    const text = [
        `New driver application submitted.`,
        `Name: ${driver.fullName}`,
        `Phone: ${driver.phone}`,
        `Email: ${driver.email}`,
        `Driver type: ${driver.driverType}`,
        `Profile Photo: ${driver.profilePhotoUrl}`,
        `ID Card: ${driver.nationalIdCardUrl}`,
        `License: ${driver.driverLicenseUrl}`,
        `Payment Receipt: ${driver.paymentReceiptUrl}`
    ].join('\n');
    const html = `
    <h2>New driver application submitted</h2>
    <p><strong>Name:</strong> ${driver.fullName}</p>
    <p><strong>Phone:</strong> ${driver.phone}</p>
    <p><strong>Email:</strong> ${driver.email}</p>
    <p><strong>Driver type:</strong> ${driver.driverType}</p>
    <p><a href="${driver.profilePhotoUrl}">Profile photo</a></p>
    <p><a href="${driver.nationalIdCardUrl}">National ID card</a></p>
    <p><a href="${driver.driverLicenseUrl}">Driver license</a></p>
    <p><a href="${driver.paymentReceiptUrl}">Payment receipt</a></p>
  `;
    await sendEmail({
        to: env.adminNotificationEmail,
        subject,
        text,
        html
    });
}
export async function sendDriverStatusEmail(driver) {
    const approved = driver.status === 'approved';
    const subject = approved
        ? 'Your JoDrive application has been approved'
        : 'Your JoDrive application has been rejected';
    const statusLine = approved
        ? 'You can now log in and use the driver dashboard.'
        : 'Your account remains blocked. Please contact support for details.';
    const text = [
        `Hello ${driver.fullName},`,
        `Your application status is now: ${driver.status}`,
        statusLine,
        driver.verificationNotes ? `Verification notes: ${driver.verificationNotes}` : ''
    ]
        .filter(Boolean)
        .join('\n');
    const html = `
    <h2>Application status updated</h2>
    <p>Hello ${driver.fullName},</p>
    <p>Your application status is now: <strong>${driver.status}</strong></p>
    <p>${statusLine}</p>
    ${driver.verificationNotes ? `<p><strong>Notes:</strong> ${driver.verificationNotes}</p>` : ''}
  `;
    await sendEmail({
        to: driver.email,
        subject,
        text,
        html
    });
}
