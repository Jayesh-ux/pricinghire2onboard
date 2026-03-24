import { useState } from "react";
import {
  Mail, Phone, MapPin, Clock, MessageCircle, ArrowRight,
  Headphones, Building2, Send,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";
import { createCustomerSupport } from "../api/customerSupport";
import { toast } from "react-toastify";

const EMAILJS_SERVICE_ID  = "hrms_service";
const EMAILJS_PUBLIC_KEY  = "887359rmxItxy9BbG";
const TEMPLATE_TO_USER    = "template_3cjaqkm";
const TEMPLATE_TO_COMPANY = "template_30yenfp";
emailjs.init(EMAILJS_PUBLIC_KEY);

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

  const mapInquiryType = (type: string) => {
    const map: Record<string, string> = {
      technical: "TECHNICAL_SUPPORT",
      sales:     "SALES_INQUIRY",
      billing:   "BILLING_QUESTION",
      demo:      "DEMO_REQUEST",
      feature:   "FEATURE_REQUEST",
      bug:       "BUG_REPORT",
      enterprise:"ENTERPRISE_CUSTOM_PLAN",
    };
    return map[type] || "OTHER";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let emailOk = true;
    let apiOk   = true;

    // ── EmailJS: try both templates, don't let failure block the API call ──
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        TEMPLATE_TO_USER,
        {
          name:    formData.fullName,
          email:   formData.email,
          message: formData.message,
        },
        EMAILJS_PUBLIC_KEY
      );
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        TEMPLATE_TO_COMPANY,
        {
          name:    formData.fullName,
          email:   formData.email,
          title:   formData.subject,
          message: formData.message,
        },
        EMAILJS_PUBLIC_KEY
      );
    } catch (emailErr) {
      emailOk = false;
      console.error("EmailJS failed:", emailErr);
    }

    // ── API: try independently ──
    try {
      await createCustomerSupport({
        fullName:    formData.fullName,
        email:       formData.email,
        phoneNumber: formData.phone,
        companyName: formData.company,
        inquiryType: mapInquiryType(formData.inquiryType),
        subject:     formData.subject,
        message:     formData.message,
        source:      "OTHER",
      });
    } catch (apiErr: any) {
      apiOk = false;
      console.error("createCustomerSupport failed:", apiErr);
      console.error("API error response:", apiErr?.response?.data);
    }

    setLoading(false);

    if (apiOk) {
      // API saved — success regardless of email
      toast.success("Message sent! We'll get back to you within 24 hours. 🎉");
      setFormData({ fullName: "", email: "", phone: "", company: "", inquiryType: "", subject: "", message: "" });
    } else if (emailOk) {
      // Email went through but API failed — still acknowledge
      toast.success("Message received via email! We'll get back to you within 24 hours.");
      setFormData({ fullName: "", email: "", phone: "", company: "", inquiryType: "", subject: "", message: "" });
    } else {
      // Both failed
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
        { Icon: MapPin, text: "5th Floor, Lodha Supremus II, Unit No. A-533/A-507, Wagle Industrial Estate, Thane West, Maharashtra 400604" },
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
            <span style={{ color: "#67E8F9" }}>Recruitment Module Support</span>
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
              Visit our FAQ section for instant answers about Recruitment Module features, pricing, and setup.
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