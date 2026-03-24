import { useState } from "react";
import {
  Shield,
  FileText,
  Cookie,
  Lock,
  X,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Linkedin,
  Twitter,
  Instagram,
  Github,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";

type ModalKey = "privacy" | "terms" | "cookie" | "security" | null;

interface ModalContent {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  lastUpdated: string;
  accentColor: string;
  sections: { heading: string; body: React.ReactNode }[];
}

const modalData: Record<Exclude<ModalKey, null>, ModalContent> = {
  privacy: {
    icon: <Shield className="w-5 h-5" />,
    title: "Privacy Policy",
    subtitle: "How we collect, use and protect your data",
    lastUpdated: "February 1, 2026",
    accentColor: "#00B4D8",
    sections: [
      {
        heading: "1. Information We Collect",
        body: (
          <>
            <p className="text-slate-400 mb-3 text-sm leading-relaxed">
              Recruitment Module collects information necessary to operate the recruitment management platform and deliver services to your organisation:
            </p>
            <ul className="space-y-2 text-slate-400 text-sm">
              {[
                "Candidate profile data: name, contact details, resume, work history, skills",
                "Recruiter and HR user account information: name, email, role, login timestamps",
                "Job posting details: title, description, department, salary range, openings",
                "Interview feedback, notes and scoring data entered by your team",
                "Onboarding checklist progress and document submission records",
                "Activity logs: actions taken within the platform, stage transitions, offer generation",
                "Device and browser metadata for security and session management",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ background: "#00B4D8" }} />
                  {item}
                </li>
              ))}
            </ul>
          </>
        ),
      },
      {
        heading: "2. How We Use Your Information",
        body: (
          <ul className="space-y-2 text-slate-400 text-sm">
            {[
              "Providing and operating the Recruitment Module platform",
              "Enabling candidate pipeline tracking, interview scheduling and onboarding workflows",
              "Generating recruiter performance reports and hiring analytics",
              "Role-based access enforcement",
              "Sending automated notifications, reminders and offer letters within the platform",
              "Improving platform performance, reliability and feature quality",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ background: "#00B4D8" }} />
                {item}
              </li>
            ))}
          </ul>
        ),
      },
      {
        heading: "3. Data Storage & Security",
        body: <p className="text-slate-400 text-sm leading-relaxed">All data is stored on secure, encrypted cloud infrastructure. We apply TLS 1.3 in transit and AES-256 at rest. Regular backups ensure data integrity and availability.</p>,
      },
      {
        heading: "4. Data Sharing",
        body: <p className="text-slate-400 text-sm leading-relaxed">We do not sell, rent or share your organisation's recruitment data with third parties. Data may only be shared with integrations (such as ERP systems) that you explicitly configure.</p>,
      },
      {
        heading: "5. Your Rights",
        body: <p className="text-slate-400 text-sm leading-relaxed">You have the right to access, correct or request deletion of your data. Contact us at <span className="font-semibold" style={{ color: "#00B4D8" }}>privacy@recruitment.module.in</span>. We respond within 30 days.</p>,
      },
    ],
  },
  terms: {
    icon: <FileText className="w-5 h-5" />,
    title: "Terms of Service",
    subtitle: "By using Recruitment Module, you agree to these terms",
    lastUpdated: "February 1, 2026",
    accentColor: "#7C3AED",
    sections: [
      { heading: "1. Acceptance of Terms", body: <p className="text-slate-400 text-sm leading-relaxed">By accessing or using Recruitment Module, you agree to be bound by these Terms of Service. If using on behalf of an organisation, you confirm authority to bind that organisation.</p> },
      {
        heading: "2. Platform Usage",
        body: (
          <ul className="space-y-2 text-slate-400 text-sm">
            {["Managing job postings, candidate pipelines, and hiring workflows", "Scheduling and tracking interviews across hiring rounds", "Generating offer letters and managing onboarding checklists", "Accessing recruiter performance reports and analytics dashboards", "Assigning roles and managing team permissions"].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0 mt-2" />{item}</li>
            ))}
          </ul>
        ),
      },
      { heading: "3. Account Responsibilities", body: <p className="text-slate-400 text-sm leading-relaxed">You are responsible for maintaining the confidentiality of your credentials. Notify us immediately of any unauthorised access.</p> },
      { heading: "4. Subscription & Billing", body: <p className="text-slate-400 text-sm leading-relaxed">Paid plans are billed per user per month as per the selected billing cycle. The Starter plan remains free. Cancellations take effect at end of the current billing period.</p> },
      { heading: "5. Intellectual Property", body: <p className="text-slate-400 text-sm leading-relaxed">All platform code and UI are the intellectual property of Recruitment Module. Your organisation retains full ownership of its candidate data and content.</p> },
      { heading: "6. Limitation of Liability", body: <p className="text-slate-400 text-sm leading-relaxed">Platform provided on an "as-is" basis. Our total liability shall not exceed the amount paid in the 3 months preceding any claim.</p> },
    ],
  },
  cookie: {
    icon: <Cookie className="w-5 h-5" />,
    title: "Cookie Policy",
    subtitle: "How Recruitment Module uses cookies and local storage",
    lastUpdated: "February 1, 2026",
    accentColor: "#F59E0B",
    sections: [
      { heading: "1. What Are Cookies?", body: <p className="text-slate-400 text-sm leading-relaxed">Cookies are small text files stored on your device. We use them to keep you signed in, remember preferences, and understand platform usage.</p> },
      {
        heading: "2. Types of Cookies We Use",
        body: (
          <div className="space-y-3">
            {[
              { type: "Essential", color: "rgba(0,180,216,0.15)", textColor: "#00B4D8", desc: "Required for login, sessions and security. Cannot be disabled." },
              { type: "Preference", color: "rgba(124,58,237,0.15)", textColor: "#A78BFA", desc: "Remember settings like billing cycle selection and pipeline filters." },
              { type: "Analytics", color: "rgba(245,158,11,0.15)", textColor: "#FCD34D", desc: "Aggregated, anonymous data that helps us improve the platform." },
            ].map((c) => (
              <div key={c.type} className="rounded-xl p-4" style={{ background: c.color, border: `1px solid ${c.textColor}30` }}>
                <span className="text-xs font-bold mb-1.5 block" style={{ color: c.textColor }}>{c.type} Cookies</span>
                <p className="text-slate-400 text-sm">{c.desc}</p>
              </div>
            ))}
          </div>
        ),
      },
      { heading: "3. Managing Cookies", body: <p className="text-slate-400 text-sm leading-relaxed">You can control cookies via browser settings. Disabling essential cookies will affect login functionality. Contact <span className="font-semibold" style={{ color: "#00B4D8" }}>hello@recruitment.module.in</span> to opt out of analytics.</p> },
    ],
  },
  security: {
    icon: <Lock className="w-5 h-5" />,
    title: "Security",
    subtitle: "How we protect your data and platform",
    lastUpdated: "February 1, 2026",
    accentColor: "#10B981",
    sections: [
      { heading: "1. Data Encryption", body: <p className="text-slate-400 text-sm leading-relaxed">All data in transit is encrypted using TLS 1.3. Data at rest uses AES-256 encryption including candidate data, credentials, offer letters and documents.</p> },
      {
        heading: "2. Access Control",
        body: (
          <ul className="space-y-2 text-slate-400 text-sm">
            {["Role-based access control (RBAC) — each user sees only what their role permits", "Salary data hidden from Tech Interviewers and Recruiters by default", "Recruiter candidate ownership enforced platform-wide", "Session timeout after 30 minutes of inactivity", "Secure password hashing using bcrypt with salt rounds"].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0 mt-2" />{item}</li>
            ))}
          </ul>
        ),
      },
      { heading: "3. Infrastructure", body: <p className="text-slate-400 text-sm leading-relaxed">Hosted on secure cloud infrastructure with automated daily backups, redundant storage and 99.9% uptime SLA on paid plans. Protected by firewalls, DDoS mitigation and vulnerability scanning.</p> },
      { heading: "4. Incident Response", body: <p className="text-slate-400 text-sm leading-relaxed">In the event of a security incident, we will notify affected organisations within 72 hours and provide a full incident report. Report vulnerabilities to <span className="font-semibold" style={{ color: "#10B981" }}>security@recruitment.module.in</span>.</p> },
    ],
  },
};

const legalLinks: { key: Exclude<ModalKey, null>; label: string; icon: React.ReactNode }[] = [
  { key: "privacy",  label: "Privacy Policy",   icon: <Shield className="w-3.5 h-3.5" /> },
  { key: "terms",    label: "Terms of Service",  icon: <FileText className="w-3.5 h-3.5" /> },
  { key: "cookie",   label: "Cookie Policy",     icon: <Cookie className="w-3.5 h-3.5" /> },
  { key: "security", label: "Security",          icon: <Lock className="w-3.5 h-3.5" /> },
];

const productLinks = [
  { label: "Features",    id: "features" },
  { label: "How it Works", id: "how" },
  { label: "Why Us",      id: "why" },
  { label: "Pricing",     id: "pricing" },
  { label: "FAQ",         id: "faq" },
];

const socialLinks = [
  { icon: <Linkedin className="w-4 h-4" />, href: "#", label: "LinkedIn" },
  { icon: <Twitter  className="w-4 h-4" />, href: "#", label: "Twitter"  },
  { icon: <Instagram className="w-4 h-4" />, href: "#", label: "Instagram" },
  { icon: <Github   className="w-4 h-4" />, href: "#", label: "GitHub"   },
];

export function Footer() {
  const [activeModal, setActiveModal] = useState<ModalKey>(null);
  const modal = activeModal ? modalData[activeModal] : null;

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offsetPosition = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
  };

  return (
    <>
      <footer
        style={{
          background: "linear-gradient(180deg, #070B15 0%, #0A0E1A 60%, #060914 100%)",
          borderTop: "1px solid rgba(0,180,216,0.12)",
        }}
      >
        

        {/* ── Main Footer Grid ── */}
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

            {/* Col 1 — Brand */}
            <div className="lg:col-span-1">
              {/* Logo */}
              <div className="flex items-center gap-2.5 mb-5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
                  style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}
                >
                  <span className="text-white text-sm font-black">RM</span>
                </div>
                <span className="text-lg font-extrabold text-white">Recruitment Module</span>
              </div>

              <p className="text-sm leading-relaxed mb-6" style={{ color: "rgba(255,255,255,0.4)" }}>
                All-in-one recruitment management — from job post to Day 1, built for modern hiring teams.
              </p>

              

              
            </div>

            {/* Col 2 — Product */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: "rgba(255,255,255,0.25)" }}>Product</p>
              <ul className="space-y-3">
                {productLinks.map((link) => (
                  <li key={link.id}>
                    <button
                      onClick={() => scrollToSection(link.id)}
                      className="text-sm transition-all duration-150 flex items-center gap-1.5 group"
                      style={{ color: "rgba(255,255,255,0.45)" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "#00B4D8"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.45)"; }}
                    >
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-1 transition-all duration-150" style={{ color: "#00B4D8" }} />
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3 — Legal */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: "rgba(255,255,255,0.25)" }}>Legal</p>
              <ul className="space-y-3">
                {legalLinks.map((link) => (
                  <li key={link.key}>
                    <button
                      onClick={() => setActiveModal(link.key)}
                      className="text-sm transition-all duration-150 flex items-center gap-2 group"
                      style={{ color: "rgba(255,255,255,0.45)" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "#00B4D8"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.45)"; }}
                    >
                      <span className="opacity-50 group-hover:opacity-100 transition-opacity" style={{ color: "#00B4D8" }}>{link.icon}</span>
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 — Contact */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: "rgba(255,255,255,0.25)" }}>Contact</p>
              <ul className="space-y-4">
                {[
                  { icon: <Mail className="w-4 h-4 flex-shrink-0" />, label: "info@averlonworld.com", href: "mailto:info@averlonworld.com" },
                  { icon: <Phone className="w-4 h-4 flex-shrink-0" />, label: "+91 9892440788", href: "tel:+919892440788" },
                  { icon: <MapPin className="w-4 h-4 flex-shrink-0" />, label: "Thane, Maharashtra\nIndia — 400604", href: null },
                ].map((item, i) => (
                  <li key={i}>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="flex items-start gap-3 text-sm transition-colors duration-150"
                        style={{ color: "rgba(255,255,255,0.45)" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = "#00B4D8"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.45)"; }}
                      >
                        <span className="mt-0.5" style={{ color: "#00B4D8" }}>{item.icon}</span>
                        {item.label}
                      </a>
                    ) : (
                      <div className="flex items-start gap-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
                        <span className="mt-0.5 flex-shrink-0" style={{ color: "#00B4D8" }}>{item.icon}</span>
                        <span style={{ whiteSpace: "pre-line" }}>{item.label}</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {/* Early access badge */}
              <div
                className="mt-7 inline-flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: "rgba(0,180,216,0.08)", border: "1px solid rgba(0,180,216,0.2)" }}
              >
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#00B4D8" }} />
                <span className="text-xs font-bold" style={{ color: "#00B4D8" }}>Now in Early Access</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Strip ── */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
              © {new Date().getFullYear()} Recruitment Module. All rights reserved.
            </p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
              Powered by{" "}
              <span className="font-bold" style={{ color: "rgba(255,255,255,0.35)" }}>Averlon</span>
            </p>
          </div>
        </div>
      </footer>

      {/* ── MODAL ── */}
      {modal && activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
          style={{ background: "rgba(6,9,20,0.85)", backdropFilter: "blur(8px)" }}
          onClick={() => setActiveModal(null)}
        >
          <div
            className="relative w-full sm:max-w-2xl sm:rounded-2xl flex flex-col overflow-hidden"
            style={{
              background: "#0D1526",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,180,216,0.08)",
              maxHeight: "90vh",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Accent top bar */}
            <div className="h-[2px] w-full flex-shrink-0" style={{ background: `linear-gradient(90deg, ${modalData[activeModal].accentColor}, transparent)` }} />

            {/* Modal header */}
            <div className="flex items-start justify-between px-7 pt-6 pb-5 flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${modalData[activeModal].accentColor}18`, border: `1px solid ${modalData[activeModal].accentColor}30`, color: modalData[activeModal].accentColor }}
                >
                  {modal.icon}
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">{modal.title}</h2>
                  <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{modal.subtitle}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-150"
                style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.12)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)"; }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Last updated */}
            <div className="mx-7 mt-5 mb-1 flex-shrink-0">
              <span
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold"
                style={{ background: `${modalData[activeModal].accentColor}12`, border: `1px solid ${modalData[activeModal].accentColor}25`, color: modalData[activeModal].accentColor }}
              >
                Last updated: {modal.lastUpdated}
              </span>
            </div>

            {/* Scrollable content */}
            <div className="overflow-y-auto px-7 py-5 flex-1" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
              <div className="space-y-8">
                {modal.sections.map((section, i) => (
                  <div key={i}>
                    <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: "rgba(255,255,255,0.85)" }}>
                      <span className="w-1 h-4 rounded-full flex-shrink-0" style={{ background: modalData[activeModal].accentColor }} />
                      {section.heading}
                    </h3>
                    <div className="pl-3">{section.body}</div>
                  </div>
                ))}
              </div>
              <div className="h-4" />
            </div>

            {/* Modal footer */}
            <div className="px-7 py-5 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.2)" }}>
              <button
                onClick={() => setActiveModal(null)}
                className="px-6 py-2.5 rounded-xl font-bold text-sm text-white transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5"
                style={{ background: `linear-gradient(135deg, ${modalData[activeModal].accentColor}, ${modalData[activeModal].accentColor}BB)`, boxShadow: `0 4px 16px ${modalData[activeModal].accentColor}30` }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}