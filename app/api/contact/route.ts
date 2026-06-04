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

interface ContactBody {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export async function POST(req: Request) {
  try {
    // Contact form sends JSON (no file attachment)
    const body: ContactBody = await req.json();

    const name    = String(body.name    || "").trim();
    const email   = String(body.email   || "").trim();
    const phone   = String(body.phone   || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { message: "Name, email and message are required" },
        { status: 400 },
      );
    }

    // Basic email format check server-side
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Please provide a valid email address" },
        { status: 400 },
      );
    }

    const senderEmail   = process.env.HR_EMAIL;
    const senderPass    = process.env.HR_EMAIL_PASS;
    const receiverEmail = process.env.HR_RECEIVER;

    if (!senderEmail || !senderPass || !receiverEmail) {
      console.error("Missing contact email environment variables", {
        CONTACT_EMAIL:      !!senderEmail,
        CONTACT_EMAIL_PASS: !!senderPass,
        CONTACT_RECEIVER:   !!receiverEmail,
      });
      return NextResponse.json(
        {
          message:
            "Mail server is not configured. Please set CONTACT_EMAIL, CONTACT_EMAIL_PASS, and CONTACT_RECEIVER in .env.local",
        },
        { status: 500 },
      );
    }

    // ── Escape all user-supplied values before HTML interpolation ────
    const safeName    = escapeHtml(name);
    const safeEmail   = escapeHtml(email);
    const safePhone   = escapeHtml(phone);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: senderEmail,
        pass: senderPass,
      },
    });

    await transporter.verify();

    await transporter.sendMail({
      from:    senderEmail,
      to:      receiverEmail,
      // replyTo uses the raw email value — it's not interpolated into HTML
      replyTo: email,
      subject: subject
        ? `Contact Form: ${safeSubject} — ${safeName}`
        : `New Contact Message from ${safeName}`,
      html: `
<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">

  <h2 style="color: #7c4dff;">✉️ New Contact Form Message</h2>

  <p>You have received a new message via the website contact form:</p>

  <table style="border-collapse: collapse; width: 100%; margin-top: 10px;">
    <tr>
      <td style="padding: 8px; font-weight: bold; width: 120px;">Name:</td>
      <td style="padding: 8px;">${safeName}</td>
    </tr>
    <tr style="background: #f9f9f9;">
      <td style="padding: 8px; font-weight: bold;">Email:</td>
      <td style="padding: 8px;">${safeEmail}</td>
    </tr>
    ${
      safePhone
        ? `<tr>
      <td style="padding: 8px; font-weight: bold;">Phone:</td>
      <td style="padding: 8px;">${safePhone}</td>
    </tr>`
        : ""
    }
    ${
      safeSubject
        ? `<tr style="background: #f9f9f9;">
      <td style="padding: 8px; font-weight: bold;">Subject:</td>
      <td style="padding: 8px;">${safeSubject}</td>
    </tr>`
        : ""
    }
  </table>

  <div style="margin-top: 20px;">
    <h3 style="margin-bottom: 5px;">💬 Message</h3>
    <p style="background: #f3f4f6; padding: 14px; border-radius: 8px; white-space: pre-wrap;">${safeMessage}</p>
  </div>

  <hr style="margin: 20px 0;" />

  <p style="font-size: 12px; color: #777;">
    This email was generated automatically from your website contact form.<br/>
    Reply directly to this email to respond to ${safeName}.
  </p>

</div>
`.trim(),
    });

    return NextResponse.json({ message: "Message sent successfully" });
  } catch (error) {
    console.error("Contact form submission error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while sending your message";

    return NextResponse.json({ message }, { status: 500 });
  }
}