import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

/** Escape HTML special characters to prevent XSS in the email body. */
function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phoneNumber = String(formData.get("phoneNumber") || "").trim();
    const coverLetter = String(formData.get("coverLetter") || "").trim();
    const position = String(formData.get("position") || "").trim();
    const resume = formData.get("resume") as File | null;

    if (!fullName || !email || !phoneNumber || !position || !resume) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 },
      );
    }

    const hrEmail = process.env.HR_EMAIL;
    const hrEmailPass = process.env.HR_EMAIL_PASS;
    const hrReceiver = process.env.HR_RECEIVER;

    if (!hrEmail || !hrEmailPass || !hrReceiver) {
      console.error("Missing email environment variables", {
        HR_EMAIL: !!hrEmail,
        HR_EMAIL_PASS: !!hrEmailPass,
        HR_RECEIVER: !!hrReceiver,
      });

      return NextResponse.json(
        {
          message:
            "Mail server is not configured. Please set HR_EMAIL, HR_EMAIL_PASS, and HR_RECEIVER in .env.local",
        },
        { status: 500 },
      );
    }

    const bytes = await resume.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: hrEmail,
        pass: hrEmailPass,
      },
    });

    await transporter.verify();

    // FIX: Escape all user-supplied strings before interpolating into HTML to
    // prevent XSS / HTML-injection in the email body.
    const safeName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phoneNumber);
    const safePosition = escapeHtml(position);
    const safeCoverLetter = escapeHtml(coverLetter);

    await transporter.sendMail({
      from: hrEmail,
      to: hrReceiver,
      // FIX: replyTo uses the raw (un-escaped) email value — it's not HTML
      replyTo: email,
      subject: `New Application for ${safePosition} - ${safeName}`,
      html: `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">

    <h2 style="color: #4F46E5;">New Job Application</h2>

    <p>You have received a new application. Details below:</p>

    <table style="border-collapse: collapse; width: 100%; margin-top: 10px;">
      <tr>
        <td style="padding: 8px; font-weight: bold;">Full Name:</td>
        <td style="padding: 8px;">${safeName}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Email:</td>
        <td style="padding: 8px;">${safeEmail}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Phone:</td>
        <td style="padding: 8px;">${safePhone}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Position:</td>
        <td style="padding: 8px;">${safePosition}</td>
      </tr>
    </table>

    <div style="margin-top: 20px;">
      <h3 style="margin-bottom: 5px;">📄 Cover Letter</h3>
      <p style="background: #f3f4f6; padding: 12px; border-radius: 8px;">
        ${safeCoverLetter || "No cover letter provided"}
      </p>
    </div>

    <hr style="margin: 20px 0;" />

    <p style="font-size: 12px; color: #777;">
      This email was generated automatically from your website job application form.
    </p>

  </div>
`.trim(),
      attachments: [
        {
          filename: resume.name,
          content: buffer,
          contentType: resume.type || undefined,
        },
      ],
    });

    return NextResponse.json({
      message: "Application submitted successfully",
    });
  } catch (error) {
    console.error("Application submission error:", error);

    // FIX: Properly typed catch block — no `any`
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while submitting the application";

    return NextResponse.json({ message }, { status: 500 });
  }
}