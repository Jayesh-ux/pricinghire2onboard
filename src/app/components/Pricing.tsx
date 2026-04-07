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
  ArrowDown,
  Phone,
  BadgeCheck,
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

// ── Plan definitions (fetched from LMS) ─────────────────────────────────────
interface StaticPlan {
  id: string;
  name: string;
  tagline: string;
  pricePerUserPerDay: number | null;
  minUsers: number;
  popular: boolean;
  isEnterprise: boolean;
  isFree: boolean;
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

const PLAN_ORDER: Record<string, number> = {
  basic: 1,
  starter: 2,
  professional: 3,
  business: 4,
  enterprise: 5,
};

const PLAN_UI_META: Record<string, Omit<StaticPlan, "id"|"name"|"tagline"|"pricePerUserPerDay"|"minUsers"|"popular"|"isEnterprise"|"isFree"|"features">> = {
  basic: {
    accentColor: "#64748B", badgeBg: "#F1F5F9", badgeText: "#475569",
    ctaBg: "#F1F5F9", ctaText: "#475569",
    cardBorder: "1.5px solid #E2EEF9", cardShadow: "0 4px 16px rgba(13,34,68,0.06)",
    checkColor: "text-slate-400",
  },
  starter: {
    accentColor: "#475569", badgeBg: "#0D2244", badgeText: "#fff",
    ctaBg: "#F1F5F9", ctaText: "#475569",
    cardBorder: "1.5px solid #E2EEF9", cardShadow: "0 4px 16px rgba(13,34,68,0.06)",
    checkColor: "text-slate-400",
  },
  professional: {
    accentColor: "#00B4D8", badgeBg: "linear-gradient(135deg,#00B4D8,#0096B7)", badgeText: "#fff",
    ctaBg: "linear-gradient(135deg,#00B4D8,#0096B7)", ctaText: "#fff",
    cardBorder: "2px solid #00B4D8", cardShadow: "0 8px 40px rgba(0,180,216,0.15)",
    checkColor: "text-cyan-500",
  },
  business: {
    accentColor: "#2563EB", badgeBg: "linear-gradient(135deg,#1E40AF,#2563EB)", badgeText: "#fff",
    ctaBg: "linear-gradient(135deg,#1E40AF,#2563EB)", ctaText: "#fff",
    cardBorder: "1.5px solid #BFDBFE", cardShadow: "0 8px 32px rgba(37,99,235,0.10)",
    checkColor: "text-blue-500",
  },
  enterprise: {
    accentColor: "#7C3AED", badgeBg: "linear-gradient(135deg,#7C3AED,#9333EA)", badgeText: "#fff",
    ctaBg: "#F1F5F9", ctaText: "#475569",
    cardBorder: "1.5px solid #DDD6FE", cardShadow: "0 4px 16px rgba(124,58,237,0.08)",
    checkColor: "text-violet-500",
  },
};

const PLAN_TAGLINES: Record<string, string> = {
  basic: "Try all features free for 7 days",
  starter: "Ideal for small hiring teams getting started",
  professional: "For growing teams that need deeper pipeline control",
  business: "Comprehensive hiring ops for scaling organisations",
  enterprise: "Starting from ₹5/user/day · 100+ users",
};

const MODULE_HIGHLIGHTS = [
  { icon: LayoutDashboard, label: "Dashboard",   desc: "KPIs, filters, quick actions"  },
  { icon: Users,           label: "Pipeline",    desc: "Kanban with 8+ stages"         },
  { icon: Calendar,        label: "Interviews",  desc: "Scheduling & notifications"    },
  { icon: FileText,        label: "Onboarding",  desc: "Per-candidate checklists"      },
  { icon: BarChart3,       label: "Reports",     desc: "Recruiter stats & Excel export"},
  { icon: Settings,        label: "Admin",       desc: "Roles, permissions & users"    },
   { icon: Shield,          label: "Security",  desc: "Role-based access & audit logs" },
  
];

const PRODUCT_ID       = "69b7e431a01880ebe871e5d0";
const EXTERNAL_API_KEY = "my-secret-key-123";
const LMS_BASE         = "https://license-system-v6ht.onrender.com";

type PricingModalKind = "same-plan" | "downgrade" | null;

export function Pricing() {
  // Track login state reactively — avoids the "shows login again after login" bug
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [plans, setPlans] = useState<StaticPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);

  // Active license check
  const [activePlanName, setActivePlanName]     = useState<string | null>(null);
  const [activePlanChecked, setActivePlanChecked] = useState(false);

  // Modal state for same-plan / downgrade guards
  const [pricingModal, setPricingModal]         = useState<PricingModalKind>(null);
  const [modalPlanName, setModalPlanName]       = useState("");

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

  // ── Fetch active license for current user ─────────────────────────────────
  useEffect(() => {
    const user = getStoredUser();
    if (!user?.email) { setActivePlanChecked(true); return; }
    const check = async () => {
      try {
        const res = await fetch(
          `${LMS_BASE}/api/external/actve-license/${user.email}?productId=${PRODUCT_ID}`,
          { headers: { "x-api-key": EXTERNAL_API_KEY } }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.activeLicense?.status === "active") {
            setActivePlanName((data.activeLicense.licenseType?.name ?? "").toLowerCase());
          }
        }
      } catch { /* non-fatal */ }
      finally { setActivePlanChecked(true); }
    };
    check();
  }, [currentUser?.email]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await fetch(
          "https://license-system-v6ht.onrender.com/api/license/public/licenses-by-product/69b7e431a01880ebe871e5d0",
        );
        const data = await res.json();
        if (!data?.licenses) throw new Error("Invalid response");

        const mapped: StaticPlan[] = data.licenses
          .map((lic: any): StaticPlan => {
            const key = (lic.licenseType?.name ?? "").toLowerCase();
            const meta = PLAN_UI_META[key] ?? PLAN_UI_META["starter"];
            const price = lic.licenseType?.price?.amount ?? 0;
            const userLimitFeature = (lic.licenseType?.features ?? []).find(
              (f: any) => f.featureSlug === "user-limit"
            );
            const minUsers = userLimitFeature?.value ?? 1;
            const features = (lic.licenseType?.features ?? [])
              .filter((f: any) => f.featureSlug !== "user-limit")
              .map((f: any) => (typeof f === "object" ? f.uiLabel : f));

            return {
              id: lic._id,
              name: lic.licenseType?.name ?? key,
              tagline: PLAN_TAGLINES[key] ?? lic.licenseType?.description ?? "",
              pricePerUserPerDay: key === "enterprise" ? null : price,
              minUsers,
              popular: key === "professional",
              isEnterprise: key === "enterprise",
              isFree: price === 0 && key !== "enterprise",
              features,
              ...meta,
            };
          })
          .sort(
            (a: StaticPlan, b: StaticPlan) =>
              (PLAN_ORDER[a.name.toLowerCase()] ?? 99) -
              (PLAN_ORDER[b.name.toLowerCase()] ?? 99)
          );

        setPlans(mapped);
      } catch (err) {
        console.error("Failed to load plans:", err);
      } finally {
        setPlansLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const navigate = useNavigate();

  const handleBuyNow = (plan: StaticPlan) => {
    if (plan.isEnterprise) {
      navigate("/contact", { state: { initialType: "sales" } });
      return;
    }

    // Read localStorage at click-time so we always have the freshest auth state
    const user = getStoredUser();

    if (user && activePlanName) {
      const selectedKey  = plan.name.toLowerCase();
      const selectedRank = PLAN_ORDER[selectedKey]    ?? 0;
      const activeRank   = PLAN_ORDER[activePlanName] ?? 0;

      // Only guard when both ranks are resolvable
      if (selectedRank > 0 && activeRank > 0) {
        if (selectedKey === activePlanName) {
          // Trying to buy the exact same plan they already have
          setModalPlanName(plan.name);
          setPricingModal("same-plan");
          return;
        }
        if (selectedRank < activeRank) {
          // Trying to go to a lower tier
          setModalPlanName(plan.name);
          setPricingModal("downgrade");
          return;
        }
        // selectedRank > activeRank → upgrade, fall through to checkout normally
      }
    }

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
    if (plan.isFree) return "Start Free Trial";
    if (currentUser && activePlanName) {
      const selectedKey  = plan.name.toLowerCase();
      const selectedRank = PLAN_ORDER[selectedKey] ?? 99;
      const activeRank   = PLAN_ORDER[activePlanName] ?? 99;
      if (selectedKey === activePlanName) return "Current Plan";
      if (selectedRank > activeRank)      return "Upgrade";
    }
    return currentUser ? "Buy Now" : "Get Started";
  };

  return (
    <>
      {/* ── Same-plan modal ── */}
      {pricingModal === "same-plan" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(13,34,68,0.55)", backdropFilter: "blur(6px)" }}
        >
          <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center shadow-2xl" style={{ border: "1px solid #E2EEF9" }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: "rgba(0,180,216,0.10)" }}
            >
              <BadgeCheck className="w-8 h-8" style={{ color: "#00B4D8" }} />
            </div>
            <h3 className="text-xl font-extrabold mb-2" style={{ color: "#0D2244" }}>
              Already on this Plan
            </h3>
            <p className="text-sm mb-6" style={{ color: "#475569" }}>
              You already have an active <strong>{modalPlanName}</strong> plan. You cannot purchase the same plan again. Please choose a higher-tier plan to upgrade.
            </p>
            <button
              onClick={() => setPricingModal(null)}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* ── Downgrade modal ── */}
      {pricingModal === "downgrade" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(13,34,68,0.55)", backdropFilter: "blur(6px)" }}
        >
          <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center shadow-2xl" style={{ border: "1px solid #E2EEF9" }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: "rgba(239,68,68,0.10)" }}
            >
              <ArrowDown className="w-8 h-8" style={{ color: "#EF4444" }} />
            </div>
            <h3 className="text-xl font-extrabold mb-2" style={{ color: "#0D2244" }}>
              Downgrade Not Allowed
            </h3>
            <p className="text-sm mb-2" style={{ color: "#475569" }}>
              You currently have an active <strong style={{ textTransform: "capitalize" }}>{activePlanName}</strong> plan.
            </p>
            <p className="text-sm mb-6" style={{ color: "#475569" }}>
              Switching to <strong>{modalPlanName}</strong> would be a downgrade, which is not permitted while your plan is active. Please choose a higher-tier plan to upgrade.
            </p>
            <button
              onClick={() => setPricingModal(null)}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#EF4444,#DC2626)" }}
            >
              Got it
            </button>
          </div>
        </div>
      )}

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
        {plansLoading ? (
          <div className="flex justify-center items-center py-16">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : null}
        <div className={`grid md:grid-cols-2 lg:grid-cols-5 gap-5 items-stretch mb-12 ${plansLoading ? "hidden" : ""}`}>
          {plans.map((plan) => (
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
                  ) : plan.isFree ? (
                    <>{getCtaLabel(plan)} <Zap className="w-3.5 h-3.5" /></>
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
    </>
  );
}