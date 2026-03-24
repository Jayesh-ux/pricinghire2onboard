import { useState, useEffect } from "react";
import {
  Check,
  Star,
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  BarChart3,
  Settings,
  Shield,
  Zap,
  Building2,
  ArrowRight,
  Phone,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

// ── Auth helper — reads localStorage directly for always-fresh state ─────────
function getStoredUser(): { name: string; email: string; hasActiveLicense: boolean } | null {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ── Static plan definitions ──────────────────────────────────────────────────
interface StaticPlan {
  id: string;
  name: string;
  tagline: string;
  pricePerUserPerDay: number | null; // null = enterprise custom
  minUsers: number;
  popular: boolean;
  isEnterprise: boolean;
  features: string[];
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  ctaBg: string;
  ctaText: string;
  cardBorder: string;
  cardShadow: string;
  checkColor: string;
}

const STATIC_PLANS: StaticPlan[] = [
  {
    id: "standard",
    name: "Standard",
    tagline: "Ideal for small hiring teams getting started",
    pricePerUserPerDay: 9,
    minUsers: 50,
    popular: false,
    isEnterprise: false,
    features: [
      "Dashboard with KPI cards & date filters",
      "Candidate profiles with stage timeline",
      "Job postings list, search & edit",
      "Basic recruitment pipeline (Kanban)",
      "Email notifications",
      "Onboarding checklist per candidate",
      "Role-based access control",
      "Up to 50 active job postings",
      "Standard support (email)",
    ],
    accentColor: "#475569",
    badgeBg: "#0D2244",
    badgeText: "#fff",
    ctaBg: "#F1F5F9",
    ctaText: "#475569",
    cardBorder: "1.5px solid #E2EEF9",
    cardShadow: "0 4px 16px rgba(13,34,68,0.06)",
    checkColor: "text-slate-400",
  },
  {
    id: "professional",
    name: "Professional",
    tagline: "For growing teams that need deeper pipeline control",
    pricePerUserPerDay: 29,
    minUsers: 10,
    popular: true,
    isEnterprise: false,
    features: [
      "Everything in Standard",
      "Advanced pipeline with 8+ stages",
      "Candidate detail tabs: interactions, feedback, emails, documents",
      "Offer letter generation",
      "Recruiter report with Excel export",
      "Employee referrals with priority display",
      "Source badges (LinkedIn, referral, walk-in)",
      "Feedback edit/delete with recruiter ownership enforcement",
      "Priority support (email + chat)",
    ],
    accentColor: "#00B4D8",
    badgeBg: "linear-gradient(135deg,#00B4D8,#0096B7)",
    badgeText: "#fff",
    ctaBg: "linear-gradient(135deg,#00B4D8,#0096B7)",
    ctaText: "#fff",
    cardBorder: "2px solid #00B4D8",
    cardShadow: "0 8px 40px rgba(0,180,216,0.15)",
    checkColor: "text-cyan-500",
  },
  {
    id: "business",
    name: "Business",
    tagline: "Comprehensive hiring ops for scaling organisations",
    pricePerUserPerDay: 49,
    minUsers: 5,
    popular: false,
    isEnterprise: false,
    features: [
      "Everything in Professional",
      "Full admin settings & permissions toggles",
      "User management (HR / Tech Interviewer / Manager / Admin)",
      "ERP user import",
      "Background verification stage",
      "Salary visibility controls per role",
      "Walk-in candidate quick-add",
      "Custom interview round labels",
      "Dedicated account manager",
    ],
    accentColor: "#2563EB",
    badgeBg: "linear-gradient(135deg,#1E40AF,#2563EB)",
    badgeText: "#fff",
    ctaBg: "linear-gradient(135deg,#1E40AF,#2563EB)",
    ctaText: "#fff",
    cardBorder: "1.5px solid #BFDBFE",
    cardShadow: "0 8px 32px rgba(37,99,235,0.10)",
    checkColor: "text-blue-500",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Starting from ₹5/user/day · 100+ users",
    pricePerUserPerDay: null,
    minUsers: 100,
    popular: false,
    isEnterprise: true,
    features: [
      "Everything in Business",
      "Unlimited job postings & users",
      "Custom workflow stages",
      "SSO / LDAP integration",
      "Advanced analytics & BI exports",
      "White-label branding option",
      "SLA-backed uptime guarantee",
      "On-premise deployment available",
      "24/7 dedicated enterprise support",
    ],
    accentColor: "#7C3AED",
    badgeBg: "linear-gradient(135deg,#7C3AED,#9333EA)",
    badgeText: "#fff",
    ctaBg: "#F1F5F9",
    ctaText: "#475569",
    cardBorder: "1.5px solid #DDD6FE",
    cardShadow: "0 4px 16px rgba(124,58,237,0.08)",
    checkColor: "text-violet-500",
  },
];

const MODULE_HIGHLIGHTS = [
  { icon: LayoutDashboard, label: "Dashboard",   desc: "KPIs, filters, quick actions"  },
  { icon: Users,           label: "Pipeline",    desc: "Kanban with 8+ stages"         },
  { icon: Calendar,        label: "Interviews",  desc: "Scheduling & notifications"    },
  { icon: FileText,        label: "Onboarding",  desc: "Per-candidate checklists"      },
  { icon: BarChart3,       label: "Reports",     desc: "Recruiter stats & Excel export"},
  { icon: Settings,        label: "Admin",       desc: "Roles, permissions & users"    },
];

export function Pricing() {
  // Track login state reactively — avoids the "shows login again after login" bug
  const [currentUser, setCurrentUser] = useState(getStoredUser);

  useEffect(() => {
    const sync = () => setCurrentUser(getStoredUser());
    // Fired by LoginModal after a successful login
    window.addEventListener("userLoginStatusChanged", sync);
    // Covers cases where another tab logs in/out
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("userLoginStatusChanged", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const navigate = useNavigate();

  const handleBuyNow = (plan: StaticPlan) => {
    if (plan.isEnterprise) {
      navigate("/contact", { state: { initialType: "sales" } });
      return;
    }

    // Read localStorage at click-time so we always have the freshest auth state
    const user = getStoredUser();

    if (user) {
      navigate("/checkout", {
        state: {
          selectedPlanId: plan.id,
          planName: plan.name,
          pricePerUserPerDay: plan.pricePerUserPerDay,
          minUsers: plan.minUsers,
        },
      });
    } else {
      toast.info("Please log in to continue with your purchase.");
      navigate("/", {
        state: {
          openLogin: true,
          redirectTo: "/checkout",
          checkoutState: {
            selectedPlanId: plan.id,
            planName: plan.name,
            pricePerUserPerDay: plan.pricePerUserPerDay,
            minUsers: plan.minUsers,
          },
        },
      });
    }
  };

  const getCtaLabel = (plan: StaticPlan) => {
    if (plan.isEnterprise) return "Contact Sales";
    return currentUser ? "Buy Now" : "Get Started";
  };

  return (
    <section
      id="pricing"
      className="relative py-16 lg:py-24 overflow-hidden"
      style={{ background: "linear-gradient(180deg,#F0F7FF 0%,#fff 50%,#F0F7FF 100%)" }}
    >
      {/* Decorative blobs */}
      <div
        className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle,rgba(0,180,216,0.07) 0%,transparent 70%)", filter: "blur(40px)" }}
      />
      <div
        className="absolute bottom-0 left-0 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle,rgba(30,64,175,0.07) 0%,transparent 70%)", filter: "blur(40px)" }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Section header ── */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
            style={{ background: "rgba(0,180,216,0.10)", border: "1px solid rgba(0,180,216,0.25)", color: "#0096B7" }}
          >
            Pricing
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold mb-3 tracking-tight" style={{ color: "#0D2244" }}>
            Simple, Transparent Pricing
          </h2>
          <p className="text-base max-w-xl mx-auto" style={{ color: "#475569" }}>
            Per-user, per-day pricing — pay only for what you use. No annual lock-ins.
          </p>
        </div>

        {/* ── Module pill strip ── */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {MODULE_HIGHLIGHTS.map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-sm font-semibold"
              style={{ border: "1.5px solid #E2EEF9", boxShadow: "0 2px 8px rgba(13,34,68,0.06)", color: "#0D2244" }}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#00B4D8" }} />
              <span>{label}</span>
              <span className="text-xs font-normal hidden sm:inline" style={{ color: "#94A3B8" }}>· {desc}</span>
            </div>
          ))}
        </div>

        {/* ── Plan cards ── */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch mb-12">
          {STATIC_PLANS.map((plan) => (
            <div
              key={plan.id}
              className="relative bg-white rounded-2xl flex flex-col h-full transition-all duration-300 hover:-translate-y-1"
              style={{ border: plan.cardBorder, boxShadow: plan.cardShadow }}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                  <div
                    className="flex items-center gap-1 px-4 py-1 rounded-full text-xs font-bold whitespace-nowrap text-white shadow-lg"
                    style={{
                      background: "linear-gradient(135deg,#00B4D8,#0096B7)",
                      boxShadow: "0 4px 14px rgba(0,180,216,0.40)",
                    }}
                  >
                    <Star className="w-3 h-3 fill-current" />
                    Most Popular
                  </div>
                </div>
              )}

              <div className="p-6 flex flex-col flex-1">
                {/* Name badge */}
                <div className="mb-3">
                  <span
                    className="inline-block px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: plan.badgeBg, color: plan.badgeText }}
                  >
                    {plan.name}
                  </span>
                </div>

                {/* Tagline */}
                <p className="text-xs mb-5 leading-relaxed" style={{ color: "#94A3B8" }}>
                  {plan.tagline}
                </p>

                {/* Price block */}
                <div className="mb-4 min-h-[72px]">
                  {plan.isEnterprise ? (
                    <>
                      <div className="text-2xl font-extrabold" style={{ color: "#7C3AED" }}>
                        Custom Quote
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#94A3B8" }}>
                        Starting from ₹5/user/day
                      </div>
                      <div
                        className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: "rgba(124,58,237,0.08)", color: "#7C3AED" }}
                      >
                        <Users className="w-3 h-3" />
                        100+ users
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-baseline gap-1 flex-wrap">
                        <span className="text-4xl font-extrabold" style={{ color: plan.accentColor }}>
                          ₹{plan.pricePerUserPerDay}
                        </span>
                        <span className="text-xs leading-tight" style={{ color: "#94A3B8" }}>
                          /user/day
                        </span>
                      </div>
                      <div
                        className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: "rgba(0,180,216,0.08)", color: "#0096B7" }}
                      >
                        <Users className="w-3 h-3" />
                        Min {plan.minUsers} users
                      </div>
                    </>
                  )}
                </div>

                {/* CTA button */}
                <button
                  onClick={() => handleBuyNow(plan)}
                  className="w-full py-2.5 rounded-xl text-sm font-bold mb-6 transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5 flex items-center justify-center gap-1.5"
                  style={{ background: plan.ctaBg, color: plan.ctaText }}
                >
                  {plan.isEnterprise ? (
                    <><Phone className="w-3.5 h-3.5" /> Contact Sales</>
                  ) : (
                    <>{getCtaLabel(plan)} <ArrowRight className="w-3.5 h-3.5" /></>
                  )}
                </button>

                {/* Feature list */}
                <div className="flex-1 flex flex-col min-h-0">
                  <p className="text-xs font-bold mb-3 flex-shrink-0" style={{ color: "#0D2244" }}>
                    Includes:
                  </p>
                  <div
                    className="overflow-y-auto pr-1 space-y-2.5"
                    style={{ height: "220px", scrollbarWidth: "thin", scrollbarColor: "#CBD5E1 transparent" }}
                  >
                    {plan.features.map((feature, fIndex) => (
                      <div key={fIndex} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 flex-shrink-0 mt-0.5 ${plan.checkColor}`} />
                        <span className="text-xs leading-snug" style={{ color: "#64748B" }}>
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── "All plans include" footer strip ── */}
        <div
          className="rounded-2xl px-8 py-6"
          style={{ background: "rgba(0,180,216,0.04)", border: "1.5px solid rgba(0,180,216,0.15)" }}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-center mb-4" style={{ color: "#0096B7" }}>
            All Plans Include
          </p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
            {[
              { Icon: Shield,    text: "Role-based access control"         },
              { Icon: Zap,       text: "Real-time notifications & toasts"  },
              { Icon: Building2, text: "Responsive grid UI"                },
              { Icon: FileText,  text: "Document & offer management"       },
              { Icon: BarChart3, text: "Recruiter performance tracking"    },
            ].map(({ Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-xs" style={{ color: "#475569" }}>
                <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#00B4D8" }} />
                {text}
              </div>
            ))}
          </div>
        </div>

      </div>

      <style>{`
        .overflow-y-auto::-webkit-scrollbar { width: 4px; }
        .overflow-y-auto::-webkit-scrollbar-track { background: transparent; }
        .overflow-y-auto::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 99px; }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover { background: #94A3B8; }
      `}</style>
    </section>
  );
}