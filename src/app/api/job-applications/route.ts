import { NextResponse } from "next/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const job_id = String(formData.get("job_id") || "").trim() || null;
    const job_title = String(formData.get("job_title") || "Open Role").trim();
    const full_name = String(formData.get("full_name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const portfolio_url = String(formData.get("portfolio_url") || "").trim();
    const cover_letter = String(formData.get("cover_letter") || "").trim();
    const cvFile = formData.get("cv") as File | null;

    if (!full_name || !email || !job_title) {
      return NextResponse.json(
        { error: "Full name, email, and job role are required." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const adminSupabase = serviceKey
      ? createServiceClient(supabaseUrl, serviceKey)
      : null;

    let cv_url: string | null = null;

    // Upload CV securely via server service role if provided
    if (cvFile && cvFile.size > 0) {
      if (!adminSupabase) {
        return NextResponse.json(
          { error: "File storage is not configured on the server." },
          { status: 500 }
        );
      }

      const ext = cvFile.name.split(".").pop()?.toLowerCase() || "pdf";
      const safeName = cvFile.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-")
        .slice(0, 40);
      const path = `resumes/${Date.now()}-${safeName}.${ext}`;

      const buffer = Buffer.from(await cvFile.arrayBuffer());
      const { error: uploadError } = await adminSupabase.storage
        .from("cms-media")
        .upload(path, buffer, {
          contentType: cvFile.type || "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json({ error: uploadError.message }, { status: 500 });
      }

      const { data: pubData } = adminSupabase.storage
        .from("cms-media")
        .getPublicUrl(path);
      cv_url = pubData.publicUrl;
    }

    // Save application record to Supabase
    const dbClient = adminSupabase || (await createClient());
    const { error: insertError } = await dbClient.from("job_applications").insert({
      job_id: job_id && job_id.length === 36 ? job_id : null,
      job_title,
      full_name,
      email,
      phone: phone || null,
      portfolio_url: portfolio_url || null,
      cover_letter: cover_letter || null,
      cv_url,
      status: "new",
    });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Fetch recipient email from site_settings (defaults to mails@planbe.co.in)
    const { data: settings } = await dbClient
      .from("site_settings")
      .select("contact_email, studio_name")
      .eq("singleton_key", "default")
      .maybeSingle();

    const recipientEmail = settings?.contact_email || "mails@planbe.co.in";
    const studioName = settings?.studio_name || "Plan Bē Architectural Design Studio";

    // Send email notification via Resend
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
            subject: `New Job Application: ${job_title} — ${full_name}`,
            html: `
              <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
                <h2 style="color: #5A3728;">New Job Application</h2>
                <p><strong>Position:</strong> ${job_title}</p>
                <p><strong>Applicant:</strong> ${full_name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
                ${
                  portfolio_url
                    ? `<p><strong>Portfolio / LinkedIn:</strong> <a href="${portfolio_url}">${portfolio_url}</a></p>`
                    : ""
                }
                ${
                  cv_url
                    ? `<p><strong>CV / Resume:</strong> <a href="${cv_url}">Download CV</a></p>`
                    : "<p><strong>CV / Resume:</strong> Not attached</p>"
                }
                <hr style="border: 0; border-top: 1px solid #e5e5e5; margin: 16px 0;" />
                <p style="white-space: pre-wrap;">${cover_letter || "No cover letter provided."}</p>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.error("Failed to send job application email:", emailErr);
      }
    }

    return NextResponse.json({ success: true, cv_url }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid application submission." }, { status: 400 });
  }
}
