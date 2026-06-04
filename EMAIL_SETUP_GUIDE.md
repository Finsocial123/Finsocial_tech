# Email Setup Guide for Job Application System

This guide will help you set up the email functionality for the job application system.

## Gmail Setup

If you're using Gmail, you need to create an "App Password" instead of using your regular Gmail password:

1. Go to your Google Account settings: https://myaccount.google.com/
2. Select "Security" from the left menu
3. Under "Signing in to Google," select "2-Step Verification" (you must have this enabled)
4. At the bottom of the page, select "App passwords"
5. Click "Select app" and choose "Mail"
6. Click "Select device" and choose "Other"
7. Enter a name (e.g., "Finsocial Job Application")
8. Click "Generate"
9. Google will display a 16-character password - copy this password
10. Use this password as your `EMAIL_PASSWORD` environment variable

## Environment Variables

Set the following environment variables in your `.env.local` file:

```
EMAIL_SERVER=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourcompany.com
EMAIL_RECIPIENT=berwalaanand0@gmail.com
```

## Job Application Emails

When a user submits a job application form, the system will:

1. Capture all form fields including name, email, phone number, and resume file
2. Format these details into an HTML email
3. Attach the uploaded resume file to the email
4. Send the email to the address specified in the EMAIL_RECIPIENT environment variable (berwalaanand0@gmail.com)

The email will include:
- Job position applied for
- Applicant's personal information (name, email, phone)
- Cover letter (if provided)
- Resume file attachment

Make sure your email service is properly configured to prevent application submission emails from being marked as spam.

