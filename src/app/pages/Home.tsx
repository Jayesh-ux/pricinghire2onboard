import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import gsap from "gsap";
import { Button } from "../components/ui/button";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { LoginModal } from "../components/LoginModal";
import { Pricing } from "../components/Pricing";
import { ChevronDown } from "lucide-react";
import { Briefcase } from "lucide-react";
import {
  Users,
  Calendar,
  FileText,
  TrendingUp,
  Shield,
  Zap,
  Target,
  Clock,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  UserCheck,
  Award,
  Sparkles,
  LayoutDashboard,
  Filter,
  ClipboardList,
  BarChart,
  Settings,
  Database,
} from "lucide-react";

// ── GeoTrack Brand Tokens ─────────────────────────────────────────
// Primary teal/cyan : #00B4D8  /  #0096B7
// Dark navy heading : #0D2244  /  #1E3A5F
// Body text         : #475569
// Light bg          : #F0F7FF  /  #EBF5FF
// Card border       : #E2EEF9
// Announcement bar  : #0D1E3D
// ─────────────────────────────────────────────────────────────────

// ── GSAP Typewriter Loader — Premium Edition ─────────────────────────────────
function GSAPTypewriterLoader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const glowRef      = useRef<HTMLDivElement>(null);
  const poweredRef   = useRef<HTMLSpanElement>(null);
  const brandRef     = useRef<HTMLSpanElement>(null);
  const cursorRef    = useRef<HTMLSpanElement>(null);
  const lineRef      = useRef<HTMLDivElement>(null);
  const taglineRef   = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const POWERED = 'Powered by ';
    const BRAND   = 'Averlon';

    if (poweredRef.current) poweredRef.current.textContent = '';
    if (brandRef.current)   brandRef.current.textContent   = '';

    const tl = gsap.timeline({ defaults: { ease: 'none' } });

    tl.fromTo(containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.6, ease: 'power2.inOut' }
    );
    tl.fromTo(glowRef.current,
      { opacity: 0, scale: 0.6 },
      { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' },
      '-=0.4'
    );
    tl.fromTo(lineRef.current,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.7, ease: 'power3.inOut' },
      '-=0.7'
    );
    POWERED.split('').forEach((char) => {
      tl.call(() => {
        if (poweredRef.current) poweredRef.current.textContent += char;
      }, [], '+=0.055');
    });
    tl.call(() => {}, [], '+=0.2');
    BRAND.split('').forEach((char) => {
      tl.call(() => {
        if (brandRef.current) brandRef.current.textContent += char;
      }, [], '+=0.08');
    });
    tl.fromTo(taglineRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      '+=0.25'
    );
    tl.to(cursorRef.current,
      { opacity: 0, duration: 0.3, ease: 'power1.inOut', repeat: 3, yoyo: true },
      '+=0.3'
    );
    tl.to(containerRef.current,
      { opacity: 0, duration: 0.7, ease: 'power2.inOut' },
      '+=0.2'
    );

    return () => { tl.kill(); };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #060D1A 0%, #0B1628 50%, #0D1F3C 100%)',
        opacity: 0,
      }}
    >
      <div ref={glowRef} style={{
        position: 'absolute',
        width: '700px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(11,94,215,0.12) 0%, rgba(30,136,229,0.05) 40%, transparent 70%)',
        pointerEvents: 'none',
        filter: 'blur(20px)',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '20%',
        width: '300px',
        height: '200px',
        borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(96,165,250,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
        filter: 'blur(30px)',
      }} />

      <div style={{ position: 'relative', textAlign: 'center', padding: '0 24px' }}>
        <div style={{
          fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
          fontSize: 'clamp(24px, 3.5vw, 42px)',
          fontWeight: 300,
          letterSpacing: '0.06em',
          lineHeight: 1.3,
          whiteSpace: 'nowrap',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <span ref={poweredRef} style={{ color: '#475569', fontWeight: 300, letterSpacing: '0.08em' }} />
          <span ref={brandRef} style={{
            background: 'linear-gradient(135deg, #93C5FD 0%, #DBEAFE 50%, #FFFFFF 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 700,
            letterSpacing: '0.04em',
          }} />
          <span ref={cursorRef} style={{
            display: 'inline-block',
            width: '1.5px',
            height: '0.9em',
            backgroundColor: '#60A5FA',
            marginLeft: '4px',
            verticalAlign: 'middle',
            borderRadius: '1px',
            boxShadow: '0 0 8px rgba(96,165,250,0.6)',
            animation: 'premiumBlink 1.1s ease-in-out infinite',
          }} />
        </div>

        <div ref={lineRef} style={{
          marginTop: '16px',
          height: '1px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(96,165,250,0.3) 20%, rgba(147,197,253,0.7) 50%, rgba(96,165,250,0.3) 80%, transparent 100%)',
          transform: 'scaleX(0)',
          transformOrigin: 'center',
        }} />

        <p ref={taglineRef} style={{
          marginTop: '20px',
          fontSize: 'clamp(11px, 1.2vw, 13px)',
          color: '#1E3A5F',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          fontWeight: 500,
          opacity: 0,
          fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        }}>
          Empowering sales teams worldwide
        </p>
      </div>

      <style>{`
        @keyframes premiumBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </div>
  );
}

export function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  // ── Scroll to top on every page load / mount ──
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Only show the GSAP loader once per session — skip it on same-route re-mounts
  // (e.g. when Pricing redirects to "/" with openLogin state after login)
  const [loading, setLoading] = useState(() => {
    const alreadyShown = sessionStorage.getItem("rm_loader_shown");
    return !alreadyShown;
  });

  useEffect(() => {
    if (!loading) return;
    sessionStorage.setItem("rm_loader_shown", "1");
    const timer = setTimeout(() => setLoading(false), 3200);
    return () => clearTimeout(timer);
  }, []);

  // ── Login Modal state ──
  const [loginOpen, setLoginOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<{ name: string; type: "admin" | "customer" } | null>(null);

  // Open login modal automatically if redirected here with openLogin state.
  // Works whether or not the loader is visible.
  useEffect(() => {
    if (location.state?.openLogin) {
      setLoginOpen(true);
      // Clear the state from history so pressing Back doesn't re-open the modal
      window.history.replaceState({}, "");
    }
  }, [location.state]);

  // Scroll to a section when navigated here with { state: { scrollTo: "sectionId" } }
  // Waits until the loader is done so the section is in the DOM.
  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target || loading) return;
    const el = document.getElementById(target);
    if (el) {
      const nav = document.querySelector("nav");
      const offset = nav ? nav.getBoundingClientRect().height : 64;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset - 8, behavior: "smooth" });
      window.history.replaceState({}, "");
    }
  }, [location.state?.scrollTo, loading]);

  const handleLoginSuccess = () => {
    // After login, redirect to checkout if pending
    if (location.state?.redirectTo && location.state?.checkoutState) {
      navigate(location.state.redirectTo, { state: location.state.checkoutState });
    }
  };

  const handleAdminLogin = (type: "admin" | "customer", name: string) => {
    setLoggedInUser({ name, type });
  };

  const scrollToSection = (id: string) => {
    if (id === "home") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const element = document.getElementById(id);
    if (element) {
      const navbar = document.querySelector("nav");
      const navbarHeight = navbar ? navbar.getBoundingClientRect().height : 64;
      window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - navbarHeight - 8, behavior: "smooth" });
    }
  };

  const [openFaq, setOpenFaq]             = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("Technical");

  const features = [
    { icon: <LayoutDashboard className="w-7 h-7" />, bg: "bg-cyan-50",  iconColor: "text-cyan-600",  accent: "from-cyan-500 to-teal-500",   title: "Smart Dashboard & Actions",        desc: "Track open jobs, total candidates, upcoming interviews and pending actions. Role-based tasks and quick actions like post job or add walk-in candidate." },
    { icon: <Users          className="w-7 h-7" />, bg: "bg-blue-50",  iconColor: "text-blue-600",  accent: "from-blue-500 to-cyan-500",   title: "Complete Candidate Profile",       desc: "Profile sidebar, recruiter assignment, source badges, timeline history, feedback, emails, documents and onboarding checklist in one view." },
    { icon: <FileText       className="w-7 h-7" />, bg: "bg-teal-50",  iconColor: "text-teal-600",  accent: "from-teal-500 to-cyan-400",   title: "Job & Position Management",        desc: "Create, edit and close job postings with skills, salary, openings and department filters. Instantly view candidates per job." },
    { icon: <Filter         className="w-7 h-7" />, bg: "bg-sky-50",   iconColor: "text-sky-600",   accent: "from-sky-500 to-cyan-500",    title: "Visual Recruitment Pipeline",      desc: "Kanban hiring stages from Applied to Onboarding. Move candidates, skip rounds and filter pipelines by job role." },
    { icon: <ClipboardList  className="w-7 h-7" />, bg: "bg-cyan-50",  iconColor: "text-cyan-700",  accent: "from-cyan-600 to-teal-500",   title: "Onboarding & Hiring Workflow",     desc: "Track offer signing, background verification, IT setup and onboarding tasks. Mark candidate as hired when completed." },
    { icon: <BarChart       className="w-7 h-7" />, bg: "bg-blue-50",  iconColor: "text-blue-700",  accent: "from-blue-600 to-sky-500",    title: "Recruiter Performance Reports",    desc: "Measure lineups, selections and rejection rates. Filter by recruiter/date and export reports to Excel." },
    { icon: <Calendar       className="w-7 h-7" />, bg: "bg-teal-50",  iconColor: "text-teal-600",  accent: "from-teal-500 to-cyan-500",   title: "Interview Tracking & Feedback",    desc: "Manage interview rounds, collect structured feedback, send reminders and monitor upcoming interviews." },
    { icon: <Shield         className="w-7 h-7" />, bg: "bg-sky-50",   iconColor: "text-sky-700",   accent: "from-sky-600 to-blue-500",    title: "Role-Based Permissions",           desc: "Control salary visibility, candidate ownership and system actions based on HR, recruiter, interviewer or admin roles." },
    { icon: <FileText       className="w-7 h-7" />, bg: "bg-cyan-50",  iconColor: "text-cyan-600",  accent: "from-cyan-500 to-sky-500",    title: "Offers & Candidate Communication", desc: "Track offer status, send email communication and manage all candidate documents centrally." },
    { icon: <Settings       className="w-7 h-7" />, bg: "bg-blue-50",  iconColor: "text-blue-600",  accent: "from-blue-500 to-teal-500",   title: "Admin & User Management",          desc: "Add users, assign roles, configure permissions and manage your team from a central admin panel." },
    { icon: <Database       className="w-7 h-7" />, bg: "bg-teal-50",  iconColor: "text-teal-700",  accent: "from-teal-600 to-cyan-500",   title: "Employee Referrals & Tracking",    desc: "Prioritise referral candidates and track application sources for better hiring decisions." },
    { icon: <RefreshCw      className="w-7 h-7" />, bg: "bg-sky-50",   iconColor: "text-sky-600",   accent: "from-sky-500 to-teal-500",    title: "Activity Logs & History",          desc: "Maintain full history of candidate actions, stage changes and recruiter interactions across the system." },
  ];

  const steps = [
    { step: "01", title: "Post a Job",         desc: "Create listings with structured templates, set requirements, salary and openings count.",                              gradient: "from-cyan-500 to-teal-500",  icon: <FileText  className="w-5 h-5 text-cyan-600" /> },
    { step: "02", title: "Track Applicants",   desc: "Organise candidates via Kanban pipeline. Filter by job, stage or recruiter instantly.",                        gradient: "from-blue-500 to-cyan-500",  icon: <Users     className="w-5 h-5 text-blue-600" /> },
    { step: "03", title: "Conduct Interviews", desc: "Schedule rounds, collect structured feedback and collaborate with the hiring panel.",                           gradient: "from-teal-500 to-cyan-400",  icon: <Calendar  className="w-5 h-5 text-teal-600" /> },
    { step: "04", title: "Select & Offer",     desc: "Compare profiles with scores, track offer status and notify candidates via email communication in-platform.",                       gradient: "from-sky-500 to-blue-500",   icon: <Target    className="w-5 h-5 text-sky-600"  /> },
    { step: "05", title: "Onboard Employee",   desc: "Complete the checklist, set up access, mark as hired and hand off to your HR team.",                           gradient: "from-cyan-600 to-teal-600",  icon: <UserCheck className="w-5 h-5 text-cyan-600" /> },
  ];

  const whyCards = [
    { icon: <Clock     className="w-9 h-9 text-white" />, gradient: "from-cyan-500 to-teal-500",  stat: "1 Platform",  statColor: "#00B4D8", title: "Everything in One Place",      desc: "Jobs, candidates, interviews, feedback and offers — managed from a single structured platform with no juggling between tools." },
    { icon: <Target    className="w-9 h-9 text-white" />, gradient: "from-blue-500 to-cyan-500",  stat: "100%", statColor: "#0096B7", title: "Centralised Recruitment",   desc: "Every job, candidate, feedback, email and document lives in one place — no more spreadsheet chaos." },
    { icon: <TrendingUp className="w-9 h-9 text-white"/>, gradient: "from-teal-500 to-cyan-400",  stat: "Smarter",   statColor: "#00B4D8", title: "Better Hiring Decisions",   desc: "Data-driven candidate scores, recruiter performance KPIs and pipeline analytics sharpen your choices." },
    { icon: <Zap       className="w-9 h-9 text-white" />, gradient: "from-sky-500 to-blue-500",   stat: "Faster",  statColor: "#0EA5C9", title: "Structured Workflows",           desc: "Structured workflow management, email reminders, onboarding checklist tracking and stage transitions keep your team on track without manual follow-ups." },
  ];

  const faqCategories = [
    { label: "Technical", questions: [
      { q: "What are the system requirements for Recruitment Module?", a: "Recruitment Module is entirely browser-based — no installation required. It works on any modern browser (Chrome, Firefox, Edge, Safari) on Windows, macOS, or Linux. You only need a stable internet connection and nothing needs to be installed on your machine." },
      { q: "How does the pipeline update work?", a: "Candidate stages, counts and dashboard KPIs refresh whenever a team member takes an action. Changes made by any recruiter or admin are reflected across all sessions." },
      { q: "Is candidate data encrypted and securely stored?", a: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We perform regular automated backups and never share your candidate data with third parties." },
      { q: "Where is the platform hosted?", a: "Recruitment Module is a cloud-hosted solution currently in Early Access. We manage the infrastructure so your team can focus on hiring without worrying about servers or maintenance." },
    ]},
    { label: "General", questions: [
      { q: "How many users can be added per plan?", a: "Starter supports up to 3 users, Professional up to 10, Business up to 30, and Enterprise has no user limit. Users can have different roles — HR, Recruiter, Interviewer or Admin — each with their own permission set." },
      { q: "Can we migrate our existing candidate data into the platform?", a: "Yes. Business and Enterprise plans support bulk candidate import via Excel/CSV. If you have data in another ATS, our team can assist with a structured migration so you don't lose historical pipeline data." },
      { q: "Is there a mobile app available?", a: "The platform is fully responsive and works smoothly on mobile browsers. A dedicated iOS and Android app is on our roadmap. In the meantime, you can add the web app to your home screen for an app-like experience." },
      { q: "How quickly can our team get started?", a: "Most teams are fully set up within 15 minutes. Create your account, invite your team, create your first job posting and you're ready to receive applications. No lengthy onboarding or professional services engagement required for Starter or Professional plans." },
    ]},
    { label: "Billing & Pricing", questions: [
      { q: "Is there a free trial on paid plans?", a: "All paid plans come with a 14-day free trial. No credit card is required to start the trial. At the end of 14 days you can choose a billing cycle and upgrade, or continue on the Starter free plan." },
      { q: "What does the Starter plan include for free?", a: "The Starter plan is permanently free for up to 3 users. It includes the dashboard KPI overview, job postings, Kanban pipeline, basic candidate profiles, stage history, manual interview tracking and email reminders." },
      { q: "Can I switch plans or billing cycles anytime?", a: "Yes. You can upgrade, downgrade or change your billing cycle at any time from the admin panel. Upgrades take effect immediately and are prorated. Downgrades take effect at the end of your current billing period." },
      { q: "Do you offer discounts for non-profits or early-stage startups?", a: "We offer special pricing for registered non-profits and pre-seed startups. Reach out to us at sales@recruitment.module.in with details about your organisation and we'll work something out." },
    ]},
    { label: "Features & Data", questions: [
      { q: "How does the recruiter performance report work?", a: "Available from the Business plan, recruiter reports track lineups sent, candidates selected, rejection rates and time-to-hire per recruiter. You can filter by date range and export the full report to Excel for leadership reviews." },
      { q: "Can we track where candidates are coming from?", a: "Yes. Each candidate profile includes a source badge — whether they came from a job board, employee referral, walk-in or direct application. Source analytics help you understand which channels deliver the best hire quality." },
      { q: "Is there an audit log of all recruiter actions?", a: "Every stage change, candidate update, feedback entry and system action is recorded in the activity log. Admins can view a full, timestamped history of every interaction on a candidate profile or across the system." },
    ]},
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {loading ? (
        <GSAPTypewriterLoader />
      ) : (
        <>
          <Navbar
            onLoginClick={() => setLoginOpen(true)}
          />
          <LoginModal
            open={loginOpen}
            onOpenChange={setLoginOpen}
            onAdminLogin={handleAdminLogin}
            onLoginSuccess={handleLoginSuccess}
            onNavigateToPricing={() => { setLoginOpen(false); scrollToSection("pricing"); }}
          />
          <main className="flex-1">

            {/* ─────────── ANNOUNCEMENT BAR ─────────── */}
            <div
              className="w-full py-2.5 px-4 text-center text-sm font-medium tracking-wide"
              style={{ background: "linear-gradient(90deg,#0D1E3D 0%,#102850 50%,#0D1E3D 100%)", color: "rgba(255,255,255,0.9)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
              Empowering Businesses with Strength, Backed by Reliability, and Grounded in Stability.
            </div>


            <section
              id="home"
              className="relative flex items-center py-12 overflow-hidden"
              style={{ background: "linear-gradient(160deg,#EBF5FF 0%,#F5FBFF 45%,#EEF8FC 100%)", minHeight: "calc(100svh - 48px)" }}
            >
              {/* ── Background blobs ── */}
              <div className="absolute top-[-60px] left-[-80px] w-[480px] h-[480px] rounded-full opacity-30 pointer-events-none" style={{ background: "radial-gradient(circle,#B2EBF2,transparent 70%)" }} />
              <div className="absolute bottom-[-60px] right-[-60px] w-[400px] h-[400px] rounded-full opacity-25 pointer-events-none" style={{ background: "radial-gradient(circle,#B3E5FC,transparent 70%)" }} />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] rounded-full opacity-15 pointer-events-none" style={{ background: "radial-gradient(ellipse,#00B4D8,transparent 70%)" }} />

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
                <div className="grid lg:grid-cols-2 gap-8 xl:gap-12 items-center">

                  {/* ── Left: copy ── */}
                  <div>
                    <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest"
                      style={{ background: "rgba(0,180,216,0.12)", border: "1px solid rgba(0,180,216,0.35)", color: "#0096B7" }}>
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                      Now in Early Access
                    </div>

                    <h1 className="text-5xl lg:text-6xl font-extrabold mb-6 leading-tight tracking-tight" style={{ color: "#0D2244" }}>
                      Hire Smarter.<br />Faster.{" "}
                      <span style={{ color: "#00B4D8" }}>Effortlessly.</span>
                    </h1>

                    <p className="text-lg mb-8 max-w-lg leading-relaxed" style={{ color: "#475569" }}>
                      All-in-one recruitment management system — manage candidates, interviews, onboarding and analytics from a single intelligent platform.
                    </p>

                    <div className="flex flex-wrap gap-4 mb-10">
                      <Button size="lg" className="h-12 px-8 rounded-full font-bold text-white border-none"
                        style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)", boxShadow: "0 8px 28px rgba(0,180,216,0.35)" }}
                        onClick={() => navigate("/contact")}>
                        Book a Demo <ArrowRight className="ml-2 w-5 h-5" />
                      </Button>
                      <Button size="lg" variant="outline" className="h-12 px-8 rounded-full font-bold"
                        style={{ borderColor: "#0D2244", color: "#0D2244", background: "transparent" }}
                        onClick={() => scrollToSection("features")}>
                        View Features
                      </Button>
                    </div>

                    <div className="flex items-center gap-3">
                      {[
                        { val: "5", lbl: "Core Modules", icon: "⬡" },
                        { val: "Free", lbl: "To Start", icon: "◈" },
                        { val: "Early", lbl: "Access", icon: "◉" },
                      ].map((s) => (
                        <div
                          key={s.lbl}
                          className="flex flex-col px-5 py-4 rounded-2xl group cursor-default"
                          style={{
                            background: "linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(240,249,255,0.7) 100%)",
                            border: "1px solid rgba(255,255,255,0.95)",
                            boxShadow: "0 4px 16px rgba(99,179,237,0.12), 0 1px 4px rgba(0,0,0,0.05)",
                            backdropFilter: "blur(12px)",
                            transition: "all 0.25s ease",
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.transform = "translateY(-3px)";
                            e.currentTarget.style.boxShadow = "0 10px 28px rgba(99,179,237,0.2), 0 2px 8px rgba(0,0,0,0.07)";
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "0 4px 16px rgba(99,179,237,0.12), 0 1px 4px rgba(0,0,0,0.05)";
                          }}
                        >
                          <span className="text-[10px] mb-2" style={{ color: "#93C5FD" }}>{s.icon}</span>
                          <p className="text-[22px] font-black leading-none" style={{ color: "#0D2244" }}>
                            {s.val}
                          </p>
                          <p className="text-[11px] mt-1.5 font-medium tracking-wide" style={{ color: "#94A3B8" }}>
                            {s.lbl}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ── Right: Dashboard UI ── */}
                  <div className="relative w-full mt-8 lg:mt-0 pt-6 pb-6 px-2">

                    {/* Glow behind card */}
                    <div className="absolute inset-0 rounded-3xl pointer-events-none"
                      style={{ background: "linear-gradient(135deg,rgba(0,180,216,0.22),rgba(13,34,68,0.12))", filter: "blur(32px)", transform: "scale(1.05)", zIndex: 0 }} />

                    {/* Dashboard card */}
                    <div className="relative rounded-3xl overflow-hidden"
                      style={{ zIndex: 1, background: "#F8FAFC", border: "1px solid rgba(0,180,216,0.2)", boxShadow: "0 24px 64px rgba(13,34,68,0.12), 0 4px 16px rgba(0,180,216,0.08)" }}>

                      {/* ── Top bar ── */}
                      <div className="flex items-center justify-between px-4 py-3" style={{ background: "#fff", borderBottom: "1px solid #E2EEF9" }}>
                        <div>
                          <p className="text-sm font-bold" style={{ color: "#0D2244" }}>Welcome back, Aarav 👋</p>
                          <p className="text-xs mt-0.5 hidden sm:block" style={{ color: "#94A3B8" }}>Here's what's happening with your recruitment today.</p>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold flex-shrink-0"
                          style={{ background: "#F0F7FF", border: "1px solid #E2EEF9", color: "#475569" }}>
                          <Calendar className="w-3.5 h-3.5" style={{ color: "#00B4D8" }} />
                          <span className="hidden sm:inline">All Time</span>
                        </div>
                      </div>

                      <div className="p-3 space-y-2.5">

                        {/* ── KPI row ── */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[
                            { label: "Open Jobs",           val: "18", icon: <Briefcase className="w-4 h-4 text-white" />, grad: "from-blue-500 to-blue-600",    trend: "+2" },
                            { label: "Total Candidates",    val: "92", icon: <Users     className="w-4 h-4 text-white" />, grad: "from-purple-500 to-pink-500",  trend: "+8" },
                            { label: "In Pipeline",         val: "82", icon: <Clock     className="w-4 h-4 text-white" />, grad: "from-emerald-500 to-teal-500", trend: "+5" },
                            { label: "Upcoming Interviews", val: "1",  icon: <Calendar  className="w-4 h-4 text-white" />, grad: "from-orange-500 to-red-500",   trend: "" },
                          ].map((kpi) => (
                            <div key={kpi.label} className="rounded-2xl p-3 flex flex-col gap-2"
                              style={{ background: "#fff", border: "1px solid #E2EEF9", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                              <div className="flex items-start justify-between">
                                <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${kpi.grad} flex items-center justify-center shadow-sm flex-shrink-0`}>
                                  {kpi.icon}
                                </div>
                                {kpi.trend && (
                                  <span className="text-xs font-bold px-1.5 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.1)", color: "#059669" }}>
                                    {kpi.trend}
                                  </span>
                                )}
                              </div>
                              <div>
                                <p className="text-lg font-extrabold leading-none" style={{ color: "#0D2244" }}>{kpi.val}</p>
                                <p className="text-xs mt-0.5 leading-tight" style={{ color: "#94A3B8" }}>{kpi.label}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* ── Bottom row: Referrals + Upcoming Interviews ── */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">

                          {/* Employee Referrals */}
                          <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2EEF9", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold" style={{ color: "#0D2244" }}>Employee Referrals</span>
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(139,92,246,0.1)", color: "#7C3AED" }}>0</span>
                              </div>
                              <UserCheck className="w-4 h-4 flex-shrink-0" style={{ color: "#94A3B8" }} />
                            </div>
                            <div className="flex flex-col items-center justify-center py-3 gap-1">
                              <Users className="w-7 h-7" style={{ color: "#E2EEF9" }} />
                              <p className="text-xs text-center" style={{ color: "#94A3B8" }}>No referred candidates yet</p>
                            </div>
                          </div>

                          {/* Upcoming Interviews */}
                          <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2EEF9", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-bold" style={{ color: "#0D2244" }}>Upcoming Interviews</span>
                              <Calendar className="w-4 h-4 flex-shrink-0" style={{ color: "#94A3B8" }} />
                            </div>
                            <div className="rounded-xl p-3" style={{ background: "#F8FAFC", border: "1px solid #E2EEF9" }}>
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <p className="text-xs font-bold" style={{ color: "#0D2244" }}>Khurshid khan</p>
                                <span className="text-xs font-semibold whitespace-nowrap" style={{ color: "#00B4D8" }}>17/2/2026 08:00 pm</span>
                              </div>
                              <p className="text-xs mb-2" style={{ color: "#64748B" }}>MERN Stack junior developer · Round 1</p>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" style={{ color: "#94A3B8" }} />
                                <span className="text-xs" style={{ color: "#94A3B8" }}>Scheduled interview</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* ── Pending Actions bar ── */}
                        <div className="rounded-2xl p-3 flex items-center justify-between"
                          style={{ background: "#fff", border: "1px solid #E2EEF9", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(249,115,22,0.1)" }}>
                              <span style={{ color: "#F97316", fontSize: "14px" }}>!</span>
                            </div>
                            <span className="text-sm font-bold" style={{ color: "#0D2244" }}>Pending Actions</span>
                          </div>
                          <span className="text-xs font-semibold px-3 py-1 rounded-full flex-shrink-0" style={{ background: "rgba(249,115,22,0.08)", color: "#F97316" }}>
                            3 tasks awaiting
                          </span>
                        </div>

                      </div>
                    </div>

                    {/* Badge TL — hide on very small screens */}
                    <div className="absolute -top-5 left-2 z-20 hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl"
                      style={{ background: "#fff", border: "1px solid #E2EEF9", boxShadow: "0 8px 24px rgba(0,180,216,0.15)" }}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}>
                        <Users className="w-3.5 h-3.5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold leading-none" style={{ color: "#0D2244" }}>92 Candidates</p>
                        <p className="text-xs mt-0.5" style={{ color: "#94A3B8", fontSize: ".6rem" }}>Active in pipeline</p>
                      </div>
                    </div>

                    {/* Badge BR — hide on very small screens */}
                    <div className="absolute -bottom-5 right-2 z-20 hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl"
                      style={{ background: "#fff", border: "1px solid #E2EEF9", boxShadow: "0 8px 24px rgba(0,180,216,0.15)" }}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg,#00B4D8,#00C9A7)" }}>
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold leading-none" style={{ color: "#0D2244" }}>Live Dashboard</p>
                        <p className="text-xs mt-0.5" style={{ color: "#94A3B8", fontSize: ".6rem" }}>Early Access</p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </section>

            {/* ─────────── FEATURES ─────────── */}
            <section id="features" className="py-14 scroll-mt-20 relative overflow-hidden" style={{ background: "#F0F7FF" }}>
              <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none opacity-40" style={{ background: "radial-gradient(ellipse,#B2EBF2,transparent 70%)" }} />
              <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none opacity-30" style={{ background: "radial-gradient(ellipse,#B3E5FC,transparent 70%)" }} />

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 mb-3 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest"
                    style={{ background: "rgba(0,180,216,0.1)", border: "1px solid rgba(0,180,216,0.25)", color: "#0096B7" }}>
                    <Sparkles className="w-3.5 h-3.5" /> Features
                  </div>
                  <h2 className="text-4xl lg:text-5xl font-extrabold mb-3 tracking-tight" style={{ color: "#0D2244" }}>
                    Everything You Need<br />to Hire Better
                  </h2>
                  <p className="text-lg max-w-2xl mx-auto" style={{ color: "#475569" }}>
                    Powerful modules designed to handle the complete recruitment lifecycle — from job post to Day 1.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {features.map((f, i) => (
                    <div key={i} className="group relative bg-white rounded-2xl p-6 overflow-hidden cursor-default transition-all duration-300 hover:-translate-y-1.5"
                      style={{ border: "1px solid #E2EEF9", boxShadow: "0 2px 12px rgba(0,150,183,0.06)" }}
                      onMouseEnter={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow="0 20px 48px rgba(0,180,216,0.15)"; el.style.borderColor="rgba(0,180,216,0.35)"; }}
                      onMouseLeave={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow="0 2px 12px rgba(0,150,183,0.06)"; el.style.borderColor="#E2EEF9"; }}
                    >
                      <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full opacity-20 pointer-events-none" style={{ background: "linear-gradient(225deg,#B2EBF2,transparent)" }} />
                      <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${f.accent} rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                      <div className={`relative w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center ${f.iconColor} mb-5 transition-transform duration-300 group-hover:scale-110`}>
                        {f.icon}
                      </div>
                      <h3 className="font-bold mb-2 text-sm leading-snug" style={{ color: "#0D2244" }}>{f.title}</h3>
                      <p className="text-xs leading-relaxed" style={{ color: "#64748B" }}>{f.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  {[{val:"12+",lbl:"Powerful Features"},{val:"5",lbl:"Core Modules"},{val:"∞",lbl:"Scalable Plans"}].map((s) => (
                    <div key={s.lbl} className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white" style={{ border: "1px solid #E2EEF9", boxShadow: "0 2px 8px rgba(0,150,183,0.07)" }}>
                      <span className="text-2xl font-extrabold" style={{ color: "#00B4D8" }}>{s.val}</span>
                      <span className="text-sm font-medium" style={{ color: "#475569" }}>{s.lbl}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ─────────── HOW IT WORKS ─────────── */}
            <section id="how" className="py-14 scroll-mt-20 md:py-20 relative overflow-hidden " style={{ background: "linear-gradient(180deg,#fff 0%,#EBF5FF 50%,#E0F2FE 100%)" }}>
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-20 left-[-120px] w-80 h-80 rounded-full opacity-25" style={{ background: "radial-gradient(circle,#B2EBF2,transparent 70%)" }} />
                <div className="absolute bottom-10 right-[-80px] w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#B3E5FC,transparent 70%)" }} />
              </div>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-12 md:mb-14">
                  <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest"
                    style={{ background: "rgba(0,180,216,0.1)", border: "1px solid rgba(0,180,216,0.25)", color: "#0096B7" }}>
                    <Sparkles className="w-3.5 h-3.5" /> How It Works
                  </div>
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4" style={{ color: "#0D2244", letterSpacing: "-2px" }}>
                    From Zero to<br />
                    <span style={{ color: "#00B4D8" }}>
                      Hired in 5 Steps
                    </span>
                  </h2>
                  <p className="text-lg max-w-lg mx-auto leading-relaxed" style={{ color: "#475569" }}>
                    A streamlined end-to-end process — post a job and welcome your next great hire without leaving the platform.
                  </p>
                </div>

                {/* Desktop */}
                <div className="hidden md:block">
                  <div className="relative flex items-center justify-between mb-6 px-8">
                    <div className="absolute left-[10%] right-[10%] top-1/2 -translate-y-1/2 h-0.5 rounded-full" style={{ background: "linear-gradient(90deg,#B2EBF2,#00B4D8,#B3E5FC,#0096B7,#B2EBF2)" }} />
                    {steps.map((s, i) => (
                      <div key={i} className="relative flex flex-col items-center z-10">
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center relative group cursor-default"
                          style={{ background: "white", boxShadow: "0 0 0 6px rgba(255,255,255,0.95), 0 8px 32px rgba(0,180,216,0.18)", border: "2px solid rgba(0,180,216,0.25)" }}>
                          <div className={`w-14 h-14 rounded-xl flex items-center justify-center font-extrabold text-xl text-white shadow-lg bg-gradient-to-br ${s.gradient} group-hover:scale-110 transition-transform duration-300`}>{s.step}</div>
                          <div className="absolute -top-2 -right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md" style={{ border: "1px solid #E2EEF9" }}>{s.icon}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-5 gap-4">
                    {steps.map((s, i) => (
                      <div key={i}
                        className={`group relative rounded-2xl p-5 transition-all duration-300 cursor-default ${i % 2 === 0 ? "mt-0" : "mt-6"}`}
                        style={{ background: "rgba(255,255,255,0.9)", border: "1px solid #E2EEF9", boxShadow: "0 4px 24px rgba(0,180,216,0.07)" }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow="0 16px 48px rgba(0,180,216,0.18)"; (e.currentTarget as HTMLDivElement).style.borderColor="rgba(0,180,216,0.4)"; (e.currentTarget as HTMLDivElement).style.transform="translateY(-6px)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow="0 4px 24px rgba(0,180,216,0.07)"; (e.currentTarget as HTMLDivElement).style.borderColor="#E2EEF9"; (e.currentTarget as HTMLDivElement).style.transform="translateY(0)"; }}
                      >
                        <div className={`h-1 w-10 rounded-full mb-4 bg-gradient-to-r ${s.gradient}`} />
                        <h4 className="font-extrabold mb-2 text-sm leading-tight" style={{ color: "#0D2244" }}>{s.title}</h4>
                        <p className="text-xs leading-relaxed" style={{ color: "#64748B" }}>{s.desc}</p>
                        <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                          style={{ background: "rgba(0,180,216,0.08)", color: "#0096B7" }}>Step {s.step}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mobile */}
                <div className="md:hidden flex flex-col gap-0 relative">
                  <div className="absolute left-8 top-6 bottom-6 w-0.5 rounded-full" style={{ background: "linear-gradient(180deg,#B2EBF2,#00B4D8,#B3E5FC)" }} />
                  {steps.map((s, i) => (
                    <div key={i} className="relative flex gap-5 pb-8 last:pb-0">
                      <div className="flex-shrink-0 relative z-10">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-extrabold text-lg text-white shadow-lg bg-gradient-to-br ${s.gradient} relative`}>
                          {s.step}
                          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow" style={{ border: "1px solid #E2EEF9" }}>{s.icon}</div>
                        </div>
                      </div>
                      <div className="flex-1 rounded-2xl p-4 mt-1" style={{ background: "rgba(255,255,255,0.92)", border: "1px solid #E2EEF9", boxShadow: "0 4px 16px rgba(0,180,216,0.07)" }}>
                        <div className={`h-0.5 w-8 rounded-full mb-3 bg-gradient-to-r ${s.gradient}`} />
                        <h4 className="font-extrabold mb-1.5 text-sm" style={{ color: "#0D2244" }}>{s.title}</h4>
                        <p className="text-xs leading-relaxed" style={{ color: "#64748B" }}>{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 md:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                  {[
                    { icon: <Clock      className="w-4 h-4" style={{color:"#00B4D8"}}/>, text: <><span>Average setup time: </span><strong style={{color:"#0096B7"}}>15 minutes</strong></> },
                    { icon: <CheckCircle2 className="w-4 h-4" style={{color:"#00B4D8"}}/>, text: "Simple onboarding" },
                    { icon: <Zap        className="w-4 h-4" style={{color:"#00B4D8"}}/>, text: "Free to start" },
                  ].map((b, i) => (
                    <span key={i} className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold bg-white" style={{ border: "1.5px solid rgba(0,180,216,0.25)", color: "#374151", boxShadow: "0 4px 16px rgba(0,180,216,0.09)" }}>
                      {b.icon}{b.text}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* ─────────── WHY US ─────────── */}
            <section id="why" className="py-14 scroll-mt-20 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#0D2244 0%,#1E3A5F 100%)" }}>
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full opacity-20" style={{ background: "radial-gradient(circle,#00B4D8,transparent 70%)" }} />
                <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-15" style={{ background: "radial-gradient(circle,#0096B7,transparent 70%)" }} />
              </div>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 mb-3 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest"
                    style={{ background: "rgba(0,180,216,0.15)", border: "1px solid rgba(0,180,216,0.3)", color: "#67E8F9" }}>
                    <Award className="w-3.5 h-3.5" /> Why Recruitment Module
                  </div>
                  <h2 className="text-4xl lg:text-5xl font-extrabold text-white mb-3 tracking-tight">Built for Modern<br />Hiring Teams</h2>
                  <p className="text-lg max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.55)" }}>Purpose-built features to eliminate chaos and bring structure to every stage of recruitment.</p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {whyCards.map((c, i) => (
                    <div key={i} className="group rounded-2xl p-7 transition-all duration-300 hover:-translate-y-2"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(0,180,216,0.18)" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor="rgba(0,180,216,0.45)"; (e.currentTarget as HTMLDivElement).style.background="rgba(0,180,216,0.08)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor="rgba(0,180,216,0.18)"; (e.currentTarget as HTMLDivElement).style.background="rgba(255,255,255,0.05)"; }}
                    >
                      <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${c.gradient} flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform`}>{c.icon}</div>
                      <p className="text-4xl font-extrabold text-center mb-1" style={{ color: c.statColor }}>{c.stat}</p>
                      <h4 className="text-center font-bold text-white mb-2">{c.title}</h4>
                      <p className="text-center text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>{c.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ─────────── PRICING ─────────── */}
            <Pricing />

            {/* ─────────── FAQ ─────────── */}
            <section id="faq" className="py-14 scroll-mt-20 relative overflow-hidden" style={{ background: "#fff" }}>
              <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none opacity-30" style={{ background: "radial-gradient(ellipse,#B2EBF2,transparent 70%)" }} />
              <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none opacity-25" style={{ background: "radial-gradient(ellipse,#B3E5FC,transparent 70%)" }} />

              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 mb-3 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest"
                    style={{ background: "rgba(0,180,216,0.1)", border: "1px solid rgba(0,180,216,0.25)", color: "#0096B7" }}>
                    <Sparkles className="w-3.5 h-3.5" /> FAQ
                  </div>
                  <h2 className="text-4xl lg:text-5xl font-extrabold mb-3 tracking-tight" style={{ color: "#0D2244" }}>
                    Frequently Asked{" "}
                    <span style={{ color: "#00B4D8" }}>Questions</span>
                  </h2>
                  <p className="text-lg max-w-xl mx-auto" style={{ color: "#475569" }}>
                    Find answers to common questions about Recruitment Module's features, pricing, and implementation.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  {faqCategories.map((cat) => {
                    const isCatOpen = activeCategory === cat.label;
                    return (
                      <div
                        key={cat.label}
                        className="rounded-2xl overflow-hidden transition-all duration-300"
                        style={{
                          border: isCatOpen ? "1px solid rgba(0,180,216,0.35)" : "1px solid #E2EEF9",
                          boxShadow: isCatOpen ? "0 4px 24px rgba(0,180,216,0.10)" : "0 2px 8px rgba(0,0,0,0.04)",
                          background: isCatOpen ? "rgba(0,180,216,0.02)" : "#F8FBFF",
                        }}
                      >
                        <button
                          onClick={() => {
                            setActiveCategory(isCatOpen ? "" : cat.label);
                            setOpenFaq(null);
                          }}
                          className="w-full flex items-center justify-between px-6 py-5 text-left"
                        >
                          <span className="text-base font-bold" style={{ color: isCatOpen ? "#0096B7" : "#0D2244" }}>
                            {cat.label}
                          </span>
                          <span
                            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300"
                            style={
                              isCatOpen
                                ? { background: "#00B4D8", color: "#fff", transform: "rotate(180deg)" }
                                : { background: "#E2EEF9", color: "#64748B" }
                            }
                          >
                            <ChevronDown className="w-4 h-4" />
                          </span>
                        </button>

                        <div
                          className="transition-all duration-300 ease-in-out overflow-hidden"
                          style={{ maxHeight: isCatOpen ? "2000px" : "0px", opacity: isCatOpen ? 1 : 0 }}
                        >
                          <div className="px-4 pb-4 flex flex-col gap-2">
                            {cat.questions.map((item, qi) => {
                              const key = `${cat.label}-${qi}`;
                              const isOpen = openFaq === key;
                              return (
                                <div
                                  key={key}
                                  className="rounded-xl overflow-hidden transition-all duration-200"
                                  style={{
                                    border: isOpen ? "1px solid rgba(0,180,216,0.25)" : "1px solid #E2EEF9",
                                    background: isOpen ? "rgba(0,180,216,0.03)" : "#fff",
                                  }}
                                >
                                  <button
                                    onClick={() => setOpenFaq(isOpen ? null : key)}
                                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                                  >
                                    <span className="text-sm font-semibold leading-snug" style={{ color: isOpen ? "#0096B7" : "#0D2244" }}>
                                      {item.q}
                                    </span>
                                    <span
                                      className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300"
                                      style={
                                        isOpen
                                          ? { background: "#00B4D8", color: "#fff", transform: "rotate(180deg)" }
                                          : { background: "#F0F7FF", color: "#64748B" }
                                      }
                                    >
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    </span>
                                  </button>
                                  <div
                                    className="overflow-hidden transition-all duration-300 ease-in-out"
                                    style={{ maxHeight: isOpen ? "400px" : "0px", opacity: isOpen ? 1 : 0 }}
                                  >
                                    <div className="px-5 pb-4">
                                      <p
                                        className="text-sm leading-relaxed pl-4 py-3 pr-3 rounded-xl"
                                        style={{
                                          borderLeft: "3px solid #00B4D8",
                                          background: "rgba(0,180,216,0.04)",
                                          color: "#475569",
                                        }}
                                      >
                                        {item.a}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* ─────────── CONTACT SUPPORT BANNER ─────────── */}
            <section className="py-8 px-4" style={{ background: "#fff" }}>
              <div className="max-w-4xl mx-auto">
                <div
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-5 rounded-2xl"
                  style={{
                    background: "linear-gradient(135deg, #0096B7 0%, #00B4D8 100%)",
                    boxShadow: "0 8px 32px rgba(0,180,216,0.25)",
                  }}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(255,255,255,0.18)" }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-white text-base leading-tight">Still have questions?</p>
                      <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.80)" }}>
                        Our team is here to help. We'll get back to you within 24 hours.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate("/contact")}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm w-full sm:w-auto justify-center flex-shrink-0 transition-all duration-200"
                    style={{ background: "#fff", color: "#0096B7", boxShadow: "0 2px 8px rgba(0,0,0,0.10)" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#F0FBFF"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}
                  >
                    Contact Support <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

          </main>
          <Footer />
        </>
      )}
    </div>
  );
}