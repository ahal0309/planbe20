import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customer_name = String(body.customer_name || body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const subject = String(body.subject || "General Enquiry").trim();
    const message = String(body.message || "").trim();

    if (!customer_name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // 1. Save enquiry to Supabase
    const { error } = await supabase.from("contact_enquiries").insert({
      customer_name,
      email,
      phone: phone || null,
      subject,
      message,
      status: "new",
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // 2. Fetch recipient email configured in /admin/settings
    const { data: settings } = await supabase
      .from("site_settings")
      .select("contact_email, studio_name")
      .eq("singleton_key", "default")
      .maybeSingle();

    const recipientEmail = settings?.contact_email || "mails@planbe.co.in";
    const studioName = settings?.studio_name || "Plan Bē Architectural Design Studio";

    // 3. Send email notification via Resend (if RESEND_API_KEY is configured)
    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

    if (resendApiKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `${studioName} <${fromEmail}>`,
            to: [recipientEmail],
            reply_to: email,
            subject: `New Enquiry: ${subject} — ${customer_name}`,
            html: `
              <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
                <h2 style="color: #5A3728;">New Website Enquiry</h2>
                <p><strong>Name:</strong> ${customer_name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
                <p><strong>Project Type / Subject:</strong> ${subject}</p>
                <hr style="border: 0; border-top: 1px solid #e5e5e5; margin: 16px 0;" />
                <p style="white-space: pre-wrap;">${message}</p>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.error("Failed to send enquiry email:", emailErr);
      }
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
