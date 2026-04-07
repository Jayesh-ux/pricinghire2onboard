import { useState } from "react";
import {
  Mail, Phone, MapPin, Clock, MessageCircle, ArrowRight,
  Headphones, Building2, Send,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
const MAIL_BASE_URL = "https://email-middleware-qyrt.onrender.com";
const MAIL_API_KEY  = "averlon-mail-2026!";

export function ContactSupport() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "", email: "", phone: "", company: "",
    inquiryType: "", subject: "", message: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let emailOk = true;

    // ── Send emails directly to mail middleware ──
    try {
      // Confirmation to user
      await fetch(`${MAIL_BASE_URL}/send-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": MAIL_API_KEY,
        },
        body: JSON.stringify({
          to:      formData.email,
          subject: "We received your message — Hire2Onboard Support",
          html: `
          <div style="background:#f0f4f8;padding:32px 16px;font-family:'Inter','Segoe UI',sans-serif;">
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
          <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(0,100,200,0.10);">

            <!-- HEADER -->
            <div style="background:linear-gradient(135deg,#0D2244 0%,#1E3A5F 40%,#00B4D8 100%);padding:40px 36px 32px;text-align:center;position:relative;overflow:hidden;">
              <div style="position:absolute;inset:0;opacity:0.08;background-image:linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px);background-size:30px 30px;pointer-events:none;"></div>
              <div style="width:58px;height:58px;background:rgba(255,255,255,0.15);border:1.5px solid rgba(255,255,255,0.3);border-radius:16px;margin:0 auto 16px;display:table-cell;vertical-align:middle;text-align:center;">
                <svg width="26" height="26" fill="none" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="white" stroke-width="2"/><polyline points="22,6 12,13 2,6" stroke="white" stroke-width="2"/></svg>
              </div>
              <h1 style="margin:0;font-size:22px;font-weight:800;color:white;letter-spacing:-0.4px;font-family:'Inter',sans-serif;">We've got your message!</h1>
              <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.65);font-family:'Inter',sans-serif;">Thank you for contacting Hire2Onboard support</p>
            </div>

            <!-- BODY -->
            <div style="padding:32px 36px;">
              <p style="font-size:15px;color:#0D2244;font-weight:700;margin:0 0 6px;font-family:'Inter',sans-serif;">Hi ${formData.fullName}!</p>
              <p style="font-size:13px;color:#5A6C7D;line-height:1.65;margin:0 0 20px;font-family:'Inter',sans-serif;">We've received your message and our <strong style="color:#0D2244;">Hire2Onboard</strong> support team will get back to you within <strong style="color:#00B4D8;">24 hours</strong>.</p>

              <!-- MESSAGE PREVIEW -->
              <div style="background:#F0FDFF;border:1.5px solid #BAF0FC;border-radius:12px;padding:16px 20px;margin:0 0 24px;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:700;color:#00B4D8;text-transform:uppercase;letter-spacing:0.06em;font-family:'Inter',sans-serif;">Your message</p>
                <p style="margin:0;font-size:13px;color:#334155;line-height:1.65;font-family:'Inter',sans-serif;">${formData.message}</p>
              </div>

              <!-- STEPS -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
                <tr>
                  <td width="33%" align="center">
                    <div style="width:32px;height:32px;border-radius:50%;background:#E0F9FF;margin:0 auto 7px;text-align:center;line-height:32px;">
                      <svg width="14" height="14" fill="none" stroke="#00B4D8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" style="vertical-align:middle;"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                    </div>
                    <div style="font-size:10px;color:#00B4D8;font-weight:700;font-family:'Inter',sans-serif;text-transform:uppercase;letter-spacing:0.04em;">Received</div>
                  </td>
                  <td width="33%" align="center">
                    <div style="width:32px;height:32px;border-radius:50%;background:#F0FDF4;margin:0 auto 7px;text-align:center;line-height:32px;">
                      <svg width="14" height="14" fill="none" stroke="#16A34A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" style="vertical-align:middle;"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                    </div>
                    <div style="font-size:10px;color:#16A34A;font-weight:700;font-family:'Inter',sans-serif;text-transform:uppercase;letter-spacing:0.04em;">In review</div>
                  </td>
                  <td width="33%" align="center">
                    <div style="width:32px;height:32px;border-radius:50%;background:#FEF3C7;margin:0 auto 7px;text-align:center;line-height:32px;">
                      <svg width="14" height="14" fill="none" stroke="#D97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" style="vertical-align:middle;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    </div>
                    <div style="font-size:10px;color:#D97706;font-weight:700;font-family:'Inter',sans-serif;text-transform:uppercase;letter-spacing:0.04em;">We reply</div>
                  </td>
                </tr>
              </table>

              <!-- CONTACT CTA -->
              <div style="background:linear-gradient(135deg,#0D2244,#1E3A5F);border-radius:12px;padding:18px 22px;text-align:center;">
                <p style="margin:0 0 4px;font-size:12px;color:rgba(255,255,255,0.6);font-family:'Inter',sans-serif;">Need urgent help?</p>
                <p style="margin:0;font-family:'Inter',sans-serif;">
                  <a href="mailto:info@averlonworld.com" style="color:#67E8F9;font-weight:700;text-decoration:none;font-family:'Inter',sans-serif;font-size:13px;">info@averlonworld.com</a>
                  <span style="color:rgba(255,255,255,0.3);margin:0 8px;font-family:'Inter',sans-serif;">|</span>
                  <span style="color:rgba(255,255,255,0.75);font-weight:600;font-family:'Inter',sans-serif;font-size:13px;">+91 9892440788</span>
                </p>
              </div>
            </div>

            <!-- FOOTER -->
            <div style="text-align:center;padding:16px 36px 24px;background:#F8FAFC;border-top:1px solid #E0F7FF;">
              <p style="margin:0 0 4px;font-size:11px;color:#94A3B8;font-family:'Inter',sans-serif;">Warm regards,<br/><strong style="color:#64748B;font-family:'Inter',sans-serif;">Hire2Onboard Support Team, Averlon</strong></p>
              <p style="margin:6px 0 0;font-size:10px;color:#CBD5E1;font-family:'Inter',sans-serif;">© ${new Date().getFullYear()} Averlon. All rights reserved.</p>
            </div>

          </div>
          </div>
        `,
        }),
      });

      // Notification to company
      await fetch(`${MAIL_BASE_URL}/send-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": MAIL_API_KEY,
        },
        body: JSON.stringify({
          to:      "info@averlonworld.com",
          subject: `[Support] ${formData.subject} — ${formData.fullName}`,
          html: `
          <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(0,100,200,0.10);">

            <!-- HEADER -->
            <div style="background:linear-gradient(135deg,#0D2244 0%,#1E3A5F 40%,#00B4D8 100%);padding:36px 36px 28px;text-align:center;position:relative;overflow:hidden;">
              <div style="position:absolute;inset:0;opacity:0.08;background-image:linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px);background-size:30px 30px;pointer-events:none;"></div>
              <div style="display:inline-block;background:rgba(255,255,255,0.15);border:1.5px solid rgba(255,255,255,0.3);border-radius:12px;padding:10px 18px;margin-bottom:14px;">
                <span style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.9);text-transform:uppercase;letter-spacing:0.08em;font-family:'Inter',sans-serif;">🔔 New Support Request</span>
              </div>
              <h1 style="margin:0;font-size:20px;font-weight:800;color:white;letter-spacing:-0.4px;font-family:'Inter',sans-serif;">${formData.subject}</h1>
              <p style="margin:8px 0 0;font-size:12px;color:rgba(255,255,255,0.60);font-family:'Inter',sans-serif;">Hire2Onboard — ${formData.inquiryType || 'General Inquiry'}</p>
            </div>

            <!-- CONTACT DETAILS -->
            <div style="padding:28px 36px 0;">
              <p style="margin:0 0 16px;font-size:11px;font-weight:700;color:#00B4D8;text-transform:uppercase;letter-spacing:0.06em;font-family:'Inter',sans-serif;">Contact Details</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;margin:0 0 24px;">
                <tr><td style="padding:7px 0;color:#94A3B8;width:110px;font-family:'Inter',sans-serif;font-size:12px;">Full Name</td><td style="padding:7px 0;font-weight:700;color:#0D2244;font-family:'Inter',sans-serif;">${formData.fullName}</td></tr>
                <tr style="border-top:1px solid #F1F5F9;"><td style="padding:7px 0;color:#94A3B8;font-family:'Inter',sans-serif;font-size:12px;">Email</td><td style="padding:7px 0;font-family:'Inter',sans-serif;"><a href="mailto:${formData.email}" style="color:#00B4D8;font-weight:600;text-decoration:none;">${formData.email}</a></td></tr>
                <tr style="border-top:1px solid #F1F5F9;"><td style="padding:7px 0;color:#94A3B8;font-family:'Inter',sans-serif;font-size:12px;">Phone</td><td style="padding:7px 0;color:#334155;font-family:'Inter',sans-serif;">${formData.phone || '—'}</td></tr>
                <tr style="border-top:1px solid #F1F5F9;"><td style="padding:7px 0;color:#94A3B8;font-family:'Inter',sans-serif;font-size:12px;">Company</td><td style="padding:7px 0;color:#334155;font-family:'Inter',sans-serif;">${formData.company || '—'}</td></tr>
                <tr style="border-top:1px solid #F1F5F9;"><td style="padding:7px 0;color:#94A3B8;font-family:'Inter',sans-serif;font-size:12px;">Inquiry Type</td><td style="padding:7px 0;font-family:'Inter',sans-serif;"><span style="display:inline-block;background:#E0F9FF;color:#00B4D8;font-size:11px;font-weight:700;padding:2px 10px;border-radius:20px;">${formData.inquiryType || 'Other'}</span></td></tr>
              </table>

              <!-- MESSAGE -->
              <p style="margin:0 0 10px;font-size:11px;font-weight:700;color:#00B4D8;text-transform:uppercase;letter-spacing:0.06em;font-family:'Inter',sans-serif;">Message</p>
              <div style="background:#F8FAFC;border:1.5px solid #E0F7FF;border-left:4px solid #00B4D8;border-radius:0 12px 12px 0;padding:16px 20px;margin:0 0 28px;">
                <p style="margin:0;font-size:13px;color:#334155;line-height:1.7;font-family:'Inter',sans-serif;">${formData.message}</p>
              </div>
            </div>

            <!-- FOOTER -->
            <div style="text-align:center;padding:16px 36px 24px;background:#F8FAFC;border-top:1px solid #E0F7FF;">
              <p style="margin:0;font-size:10px;color:#CBD5E1;font-family:'Inter',sans-serif;">Hire2Onboard Internal Notification · © ${new Date().getFullYear()} Averlon</p>
            </div>

          </div>
          </div>
        `,
        }),
      });
    } catch (emailErr) {
      emailOk = false;
      console.error("Mail send failed:", emailErr);
    }

    setLoading(false);

    if (emailOk) {
      toast.success("Message sent! We'll get back to you within 24 hours. 🎉");
      setFormData({ fullName: "", email: "", phone: "", company: "", inquiryType: "", subject: "", message: "" });
    } else {
      toast.error("Failed to send message. Please try again or call us directly.");
    }
  };

  const channels = [
    {
      Icon:    Headphones,
      title:   "Customer Support",
      accent:  "#00B4D8",
      bgAccent:"rgba(0,180,216,0.08)",
      borderAc:"rgba(0,180,216,0.20)",
      details: [
        { Icon: Mail,  text: "info@averlonworld.com" },
        { Icon: Phone, text: "+91 9892440788" },
        { Icon: Clock, text: "24/7 Support Available" },
      ],
    },
    {
      Icon:    Building2,
      title:   "Sales Inquiries",
      accent:  "#7C3AED",
      bgAccent:"rgba(124,58,237,0.08)",
      borderAc:"rgba(124,58,237,0.20)",
      details: [
        { Icon: Mail,  text: "info@averlonworld.com" },
        { Icon: Phone, text: "+91 9892440788" },
        { Icon: Clock, text: "Mon–Fri: 9:30 AM – 6:30 PM IST" },
      ],
    },
    {
      Icon:    MapPin,
      title:   "Office Location",
      accent:  "#059669",
      bgAccent:"rgba(5,150,105,0.08)",
      borderAc:"rgba(5,150,105,0.20)",
      details: [
        { Icon: MapPin, text: "5th Floor, Lodha Supremus II, Unit No. A-533/A-515, Wagle Industrial Estate, Thane West, Maharashtra 400604" },
      ],
    },
  ];

  const inputCls =
    "w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 placeholder:text-gray-300 focus:outline-none focus:border-[#00B4D8] focus:bg-white transition-all";
  const labelCls = "block text-[11px] font-bold text-gray-500 mb-1.5 uppercase tracking-wider";

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg,#F0F7FF 0%,#F8FAFF 50%,#EBF5FF 100%)" }}>

      {/* ── Hero ── */}
      <div
        className="relative pt-16 pb-24 text-center overflow-hidden"
        style={{ background: "linear-gradient(135deg,#0D2244 0%,#1E3A5F 40%,#00B4D8 100%)" }}
      >
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px,white 1px,transparent 0)", backgroundSize: "28px 28px" }}
        />
        {/* Glow orbs */}
        <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full blur-3xl pointer-events-none"
          style={{ background: "rgba(0,180,216,0.15)" }} />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full blur-3xl pointer-events-none"
          style={{ background: "rgba(255,255,255,0.08)" }} />

        <div className="relative z-10 max-w-2xl mx-auto px-6">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-white text-xs font-semibold mb-5 backdrop-blur-sm"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.20)" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            We're here to help — 24/7 Support Available
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
            Get In Touch with
            <br />
            <span style={{ color: "#67E8F9" }}>Hire2Onboard Support</span>
          </h1>
          <p className="text-sm max-w-md mx-auto leading-relaxed" style={{ color: "rgba(255,255,255,0.70)" }}>
            Our support team is ready to help you with questions, technical issues, or sales inquiries — any time.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 sm:px-8">

        {/* ── Channel Cards ── */}
        <div className="relative z-10 -mt-12 mb-14">
          <div className="grid md:grid-cols-3 gap-4">
            {channels.map((ch, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-5 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{ border: `1.5px solid ${ch.borderAc}` }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: ch.bgAccent, border: `1px solid ${ch.borderAc}` }}
                >
                  <ch.Icon className="w-4 h-4" style={{ color: ch.accent }} />
                </div>
                <h3 className="text-sm font-bold mb-3" style={{ color: "#0D2244" }}>{ch.title}</h3>
                <div className="space-y-2">
                  {ch.details.map((d, j) => (
                    <div key={j} className="flex items-start gap-2 text-xs" style={{ color: "#64748B" }}>
                      <d.Icon className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: "#CBD5E1" }} />
                      <span className="leading-relaxed">{d.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-gray-200" />
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-gray-200 shadow-sm text-[11px] font-bold whitespace-nowrap"
            style={{ color: "#94A3B8" }}
          >
            <Send className="w-3 h-3" style={{ color: "#00B4D8" }} />
            Send a Message
          </div>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-1.5" style={{ color: "#0D2244" }}>
            Contact Support Form
          </h2>
          <p className="text-xs" style={{ color: "#94A3B8" }}>
            Fill out the form and our team will respond within 24 hours
          </p>
        </div>

        {/* ── Form ── */}
        <div
          className="bg-white rounded-3xl p-8 mb-14 shadow-xl"
          style={{ border: "1.5px solid #E2EEF9" }}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Full Name <span style={{ color: "#00B4D8" }}>*</span></label>
                <input name="fullName" value={formData.fullName} onChange={handleChange} required placeholder="Aarav Sharma" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Email Address <span style={{ color: "#00B4D8" }}>*</span></label>
                <input name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="aarav@company.com" className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Phone Number</label>
                <input name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 98765 43210" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Company Name</label>
                <input name="company" value={formData.company} onChange={handleChange} placeholder="Acme Corp" className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Inquiry Type <span style={{ color: "#00B4D8" }}>*</span></label>
                <div className="relative">
                  <select
                    name="inquiryType" value={formData.inquiryType} onChange={handleChange} required
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 focus:outline-none focus:border-[#00B4D8] focus:bg-white transition-all appearance-none pr-8"
                  >
                    <option value="">Select type</option>
                    <option value="technical">Technical Support</option>
                    <option value="sales">Sales Inquiry</option>
                    <option value="billing">Billing Question</option>
                    <option value="demo">Demo Request</option>
                    <option value="feature">Feature Request</option>
                    <option value="bug">Bug Report</option>
                    <option value="enterprise">Enterprise Custom Plan</option>
                    <option value="other">Other</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
              <div>
                <label className={labelCls}>Subject <span style={{ color: "#00B4D8" }}>*</span></label>
                <input name="subject" value={formData.subject} onChange={handleChange} required placeholder="How can we help?" className={inputCls} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Message <span style={{ color: "#00B4D8" }}>*</span></label>
              <textarea
                name="message" value={formData.message} onChange={handleChange} required rows={4}
                placeholder="Please describe your inquiry in detail…"
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 placeholder:text-gray-300 focus:outline-none focus:border-[#00B4D8] focus:bg-white transition-all resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFormData({ fullName: "", email: "", phone: "", company: "", inquiryType: "", subject: "", message: "" })}
                className="px-6 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-all"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-7 py-2.5 rounded-xl text-white text-xs font-bold transition-all hover:-translate-y-0.5 hover:opacity-90 shadow-md disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)", boxShadow: "0 4px 14px rgba(0,180,216,0.35)" }}
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? "Sending…" : "Send Message"}
              </button>
            </div>
          </form>
        </div>

        {/* ── FAQ CTA ── */}
        <div
          className="relative overflow-hidden rounded-3xl p-10 text-center mb-16 shadow-xl"
          style={{ background: "linear-gradient(135deg,#0D2244 0%,#1E3A5F 60%,#00B4D8 100%)" }}
        >
          <div className="absolute top-0 left-0 w-48 h-48 rounded-full blur-3xl pointer-events-none"
            style={{ background: "rgba(0,180,216,0.15)" }} />
          <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full blur-3xl pointer-events-none"
            style={{ background: "rgba(255,255,255,0.06)" }} />
          <div className="relative z-10">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "rgba(255,255,255,0.15)" }}
            >
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-extrabold text-white mb-2">Looking for Quick Answers?</h3>
            <p className="text-xs mb-6 max-w-xs mx-auto leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
              Visit our FAQ section for instant answers about Hire2Onboard features, pricing, and setup.
            </p>
            <button
              onClick={() => navigate("/", { state: { scrollTo: "faq" } })}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-white rounded-xl font-bold text-sm transition-all duration-200 hover:shadow-lg hover:scale-105"
              style={{ color: "#0096B7" }}
            >
              Visit FAQ Section
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}