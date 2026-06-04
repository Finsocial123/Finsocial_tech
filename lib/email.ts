import nodemailer from 'nodemailer';

export type EmailAttachment = {
  filename: string;
  content: Buffer;
  contentType: string;
};

export type JobApplicationData = {
  fullName: string;
  email: string;
  phoneNumber: string;
  position: string;
  coverLetter?: string;
  resume?: EmailAttachment;
};

export type MeetingScheduleData = {
  name: string;
  email: string;
  company?: string;
  investmentAmount?: string;
  message?: string;
  selectedDay: string;
  selectedTime: string;
};

export async function sendJobApplicationEmail(data: JobApplicationData, recipientEmail: string): Promise<boolean> {
  try {
    // Check if we're in development/testing mode (use mock transport)
    const isDev = !process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'your-app-password';
    
    let transporter;
    
    if (isDev) {
      // For development, use a test account that logs instead of sending
      console.log('⚠️ Using development mode for email - emails will be logged but not sent');
      
      // Create a dev transporter that just logs
      transporter = {
        sendMail: async (mailOptions: any) => {
          console.log('📧 DEVELOPMENT MODE - Email would be sent with the following:');
          console.log('To:', mailOptions.to);
          console.log('From:', mailOptions.from);
          console.log('Subject:', mailOptions.subject);
          console.log('Content:', mailOptions.html);
          console.log('Attachments:', mailOptions.attachments?.length || 0);
          if (mailOptions.attachments?.[0]) {
            console.log('File:', mailOptions.attachments[0].filename, mailOptions.attachments[0].contentType);
          }
          
          // Return fake success message
          return { messageId: 'dev-mode-' + Date.now() };
        }
      };
    } else {
      // Create a real transporter using environment variables
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_SERVER,
        port: Number(process.env.EMAIL_PORT),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
    }

    // Format the email content
    const htmlContent = `
      <h2>New Job Application</h2>
      <p><strong>Position:</strong> ${data.position}</p>
      <h3>Applicant Information:</h3>
      <ul>
        <li><strong>Name:</strong> ${data.fullName}</li>
        <li><strong>Email:</strong> ${data.email}</li>
        <li><strong>Phone:</strong> ${data.phoneNumber}</li>
      </ul>
      ${data.coverLetter ? `<h3>Cover Letter:</h3><p>${data.coverLetter.replace(/\n/g, '<br>')}</p>` : ''}
    `;

    // Create attachments array if resume exists
    const attachments = data.resume ? [data.resume] : [];

    // Send email
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@example.com',
      to: recipientEmail,
      subject: `Job Application: ${data.position} - ${data.fullName}`,
      html: htmlContent,
      attachments,
    });

    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

export async function sendMeetingConfirmationEmail(data: MeetingScheduleData): Promise<boolean> {
  try {
    // Check if we're in development/testing mode (use mock transport)
    const isDev = !process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'your-app-password';
    
    let transporter;
    
    if (isDev) {
      // For development, use a test account that logs instead of sending
      console.log('⚠️ Using development mode for email - emails will be logged but not sent');
      
      // Create a dev transporter that just logs
      transporter = {
        sendMail: async (mailOptions: any) => {
          console.log('📧 DEVELOPMENT MODE - Email would be sent with the following:');
          console.log('To:', mailOptions.to);
          console.log('From:', mailOptions.from);
          console.log('Subject:', mailOptions.subject);
          console.log('Content:', mailOptions.html);
          
          // Return fake success message
          return { messageId: 'dev-mode-' + Date.now() };
        }
      };
    } else {
      // Create a real transporter using environment variables
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_SERVER,
        port: Number(process.env.EMAIL_PORT),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
    }

    // Format the email content for the admin
    const adminHtmlContent = `
      <h2>New Meeting Request</h2>
      <h3>Investor Information:</h3>
      <ul>
        <li><strong>Name:</strong> ${data.name}</li>
        <li><strong>Email:</strong> ${data.email}</li>
        ${data.company ? `<li><strong>Company:</strong> ${data.company}</li>` : ''}
        ${data.investmentAmount ? `<li><strong>Investment Amount:</strong> ${data.investmentAmount}</li>` : ''}
      </ul>
      <h3>Meeting Details:</h3>
      <ul>
        <li><strong>Day:</strong> ${data.selectedDay}</li>
        <li><strong>Time:</strong> ${data.selectedTime}</li>
      </ul>
      ${data.message ? `<h3>Additional Information:</h3><p>${data.message.replace(/\n/g, '<br>')}</p>` : ''}
    `;

    // Format the email content for the user
    const userHtmlContent = `
      <h2>Your Meeting Request with Finsocial AI</h2>
      <p>Dear ${data.name},</p>
      <p>Thank you for your interest in investing with Finsocial AI. We have received your meeting request.</p>
      <h3>Meeting Details:</h3>
      <ul>
        <li><strong>Day:</strong> ${data.selectedDay}</li>
        <li><strong>Time:</strong> ${data.selectedTime}</li>
      </ul>
      <p>Our team will reach out to you with a meeting link closer to the scheduled time. If you need to make any changes to your appointment or have any questions, please contact us.</p>
      <p>Best regards,<br>Finsocial AI Investment Team</p>
    `;

    // Send email to admin
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@example.com',
      to: process.env.EMAIL_RECIPIENT || 'berwalaanand0@gmail.com',
      subject: `Meeting Request: ${data.name} - Investor`,
      html: adminHtmlContent,
    });

    // Send confirmation email to user
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@example.com',
      to: data.email,
      subject: `Meeting Confirmation - Finsocial AI`,
      html: userHtmlContent,
    });

    console.log('Meeting confirmation emails sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending meeting confirmation emails:', error);
    return false;
  }
} 