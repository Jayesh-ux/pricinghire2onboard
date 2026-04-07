import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import {
  ArrowLeft, Building2, Mail, Phone, MapPin, CreditCard,
  Users, ShieldCheck, Lock, BadgeCheck, CheckCircle2, Gift, ArrowUp, ArrowDown,
} from "lucide-react";
import { purchaseLicense } from "../api/license";
import { createOrder, verifyPayment } from "../api/payment";
import { loadRazorpay } from "../api/loadRazorpay";
import { getStoredUser } from "../api/auth";
import { toast } from "react-toastify";

type BillingCycle = "monthly" | "quarterly" | "half-yearly" | "yearly";

const cycles: BillingCycle[]                    = ["monthly", "quarterly", "half-yearly", "yearly"];
const cycleLabels: Record<BillingCycle, string> = { monthly: "Mo", quarterly: "Qtr", "half-yearly": "6M", yearly: "Yr" };

// ── Constants ─────────────────────────────────────────────────────────────────
const PRODUCT_ID       = "69b7e431a01880ebe871e5d0"; // HRMS
const EXTERNAL_API_KEY = "my-secret-key-123";
const LMS_BASE         = "https://license-system-v6ht.onrender.com";

// ── Sync hashed password to LMS after any activation / upgrade ────────────────
async function syncPasswordToLms(email: string, hashedPassword: string) {
  try {
    await fetch(`${LMS_BASE}/api/external/customer-password-sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": EXTERNAL_API_KEY,
      },
      body: JSON.stringify({ email, hashedPassword }),
    });
  } catch (err) {
    console.warn("Password sync to LMS failed (non-fatal):", err);
  }
}

export function CheckoutPage() {
  const location     = useLocation();
  const navigate     = useNavigate();
  const loggedInUser = getStoredUser();

  const selectedPlanId      = location.state?.selectedPlanId ?? "";
  const selectedPlan        = location.state?.selectedPlan   ?? "";
  const initialBillingCycle = (location.state?.billingCycle  ?? "monthly") as BillingCycle;

  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialBillingCycle);
  const [activating, setActivating]     = useState(false);
  const [numUsers, setNumUsers]         = useState<number>(0);

  // ── Upgrade / guard state ──────────────────────────────────────────────────
  const [isUpgrade, setIsUpgrade]                 = useState(false);
  const [existingLicenseId, setExistingLicenseId] = useState<string>("");
  const [existingPlanName, setExistingPlanName]   = useState("Current");
  const [showUpgradeModal, setShowUpgradeModal]   = useState(false);
  type ModalKind = "upgrade" | "same-plan" | "downgrade";
  const [modalKind, setModalKind]                 = useState<ModalKind>("upgrade");

  const [formData, setFormData] = useState({
    companyName: "", email: "", phone: "",
    address: "", city: "", state: "", pincode: "", gstNumber: "",
  });

  const [lmsPlan, setLmsPlan] = useState<{
    licenseId: string; planName: string; pricePerUser: number; includedUsers: number;
    pricePerUserPerDay?: number; minUsers?: number;
    discountConfig: { monthly: number; quarterly: number; "half-yearly": number; yearly: number };
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const isFree = lmsPlan?.pricePerUser === 0;

  // Auth guard
  useEffect(() => {
    if (!getStoredUser()) navigate("/", { state: { openLogin: true } });
  }, []);

  // Pre-fill email
  useEffect(() => {
    if (loggedInUser?.email) {
      setFormData((prev) => ({ ...prev, email: loggedInUser.email }));
    }
  }, [loggedInUser?.email]);

  // ── Check for existing active license → guard same-plan / downgrade / upgrade
  useEffect(() => {
    if (!loggedInUser?.email) return;

    const PLAN_RANK: Record<string, number> = {
      basic: 1, starter: 2, professional: 3, business: 4, enterprise: 5,
    };

    const checkExisting = async () => {
      try {
        const res = await fetch(
          `${LMS_BASE}/api/external/actve-license/${loggedInUser.email}?productId=${PRODUCT_ID}`,
          { headers: { "x-api-key": EXTERNAL_API_KEY } }
        );
        if (!res.ok) return;
        const data = await res.json();


        if (!data.activeLicense || data.activeLicense.status !== "active") {
          return;
        }

        const lic = data.activeLicense;

        // API returns licenseTypeId (populated object), not licenseType
        const lt = lic.licenseTypeId;

        const activeName  = (lt?.name ?? "").toLowerCase();
        const activePrice = lt?.price?.amount ?? null;
        const activeIsFree = activePrice !== null && activePrice === 0;

        const licId = lic._id ?? lic.licenseId ?? lic.id ?? "";


        setExistingPlanName(lt?.name ?? "Current");
        setExistingLicenseId(licId);

        // The plan the user is trying to buy — Pricing passes planName in navigate state
        const selectedName = (location.state?.planName ?? "").toLowerCase();


        if (!selectedName) {
          return;
        }
        if (!activeName) {
          return;
        }

        const activeRank   = PLAN_RANK[activeName]   ?? 0;
        const selectedRank = PLAN_RANK[selectedName] ?? 0;


        if (activeName === selectedName) {
          setModalKind("same-plan");
          setShowUpgradeModal(true);
          return;
        }

        if (selectedRank > 0 && activeRank > 0 && selectedRank < activeRank) {
          setModalKind("downgrade");
          setShowUpgradeModal(true);
          return;
        }

        // Free → paid: normal purchase, no popup
        // Paid → higher paid: show upgrade confirmation
        if (!activeIsFree && activeRank > 0 && selectedRank > activeRank) {
          setIsUpgrade(true);
          setModalKind("upgrade");
          setShowUpgradeModal(true);
          return;
        }

      } catch (err) {
        console.error("License check failed:", err);
      }
    };
    checkExisting();
  }, [loggedInUser?.email]);

  // ── Resolve target plan from LMS by _id ──────────────────────────────────
  useEffect(() => {
    // selectedPlanId is now always the MongoDB _id from the Pricing page
    const planLookupId = selectedPlanId || selectedPlan;
    if (!planLookupId) { setLoading(false); return; }

    const resolvePlan = async () => {
      try {
        const res  = await fetch(
          `${LMS_BASE}/api/license/public/licenses-by-product/${PRODUCT_ID}`,
          { headers: { "x-api-key": EXTERNAL_API_KEY } }
        );
        const data = await res.json();
        if (!data?.licenses) throw new Error("Invalid response");

        // Match by license _id (what Pricing page now sends)
        const lic = data.licenses.find((l: any) => l._id === planLookupId)
          // fallback: match by licenseType _id (legacy path)
          ?? data.licenses.find((l: any) => l.licenseType._id === planLookupId);

        if (!lic) {
          toast.error("Plan not found. Please go back and try again.");
          setLoading(false);
          return;
        }

        const lt      = lic.licenseType;
        const price   = lt.price?.amount ?? 0;
        const priceUnit = lt.price?.priceUnit ?? "per_user_per_day";
        const isPerDay  = priceUnit === "per_user_per_day";

        // Extract minUsers from features
        const userFeature = (lt.features ?? []).find(
          (f: any) => f.featureSlug === "user-limit"
        );
        const minUsers = userFeature?.value ?? 1;

        setNumUsers(minUsers);
        setLmsPlan({
          licenseId:          lic._id,
          planName:           lt.name,
          pricePerUser:       price,
          includedUsers:      minUsers,
          pricePerUserPerDay: isPerDay ? price : undefined,
          minUsers,
          discountConfig:     lt.discountConfig ?? { monthly: 0, quarterly: 5, "half-yearly": 10, yearly: 20 },
        });
      } catch (err) {
        console.error("Failed to resolve plan:", err);
        toast.error("Failed to load plan details. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    resolvePlan();
  }, [selectedPlanId, selectedPlan]);

  // ── Price calculations ────────────────────────────────────────────────────
  const getDaysInCycle   = () => ({ monthly: 30, quarterly: 90, "half-yearly": 180, yearly: 365 }[billingCycle]);
  const getMonthsInCycle = () => ({ monthly: 1,  quarterly: 3,  "half-yearly": 6,   yearly: 12  }[billingCycle]);

  const effectiveUsers = () => {
    if (!lmsPlan) return 0;
    // Always use numUsers for per-day pricing (user can adjust above minUsers)
    return lmsPlan.pricePerUserPerDay !== undefined ? numUsers : lmsPlan.includedUsers;
  };

  const getSubtotal = () => {
    if (!lmsPlan) return 0;
    // Per-user-per-day: price × days × users (HRMS pricing model)
    if (lmsPlan.pricePerUserPerDay !== undefined) {
      return Math.round(lmsPlan.pricePerUserPerDay * getDaysInCycle() * effectiveUsers());
    }
    // Per-user-per-month fallback
    return Math.round(lmsPlan.pricePerUser * getMonthsInCycle() * lmsPlan.includedUsers);
  };
  const getSavingsPercent     = () => lmsPlan?.discountConfig?.[billingCycle] ?? 0;
  const getDiscount           = () => getSubtotal() * (getSavingsPercent() / 100);
  const getPriceAfterDiscount = () => getSubtotal() - getDiscount();
  const getTax                = () => getPriceAfterDiscount() * 0.18;
  const getTotal              = () => getPriceAfterDiscount() + getTax();

  const getBillingText   = () => ({ monthly: "Monthly", quarterly: "Quarterly", "half-yearly": "Half-Yearly", yearly: "Yearly" }[billingCycle]);
  const getBillingPeriod = () => ({ monthly: "30 days", quarterly: "90 days", "half-yearly": "180 days", yearly: "365 days" }[billingCycle]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lmsPlan) { toast.error("Plan not loaded. Please refresh and try again."); return; }

    setActivating(true);
    try {
      // Build payload — add upgrade fields when user already has an active plan
      const purchasePayload: Record<string, any> = {
        name:         formData.companyName,
        email:        loggedInUser.email,
        licenseId:    lmsPlan.licenseId,
        billingCycle,
        amount:       isFree ? 0 : getTotal(),
        currency:     "INR",
      };
      if (isUpgrade && existingLicenseId) {
        purchasePayload.isUpgrade         = true;
        purchasePayload.existingLicenseId = existingLicenseId;
      }

      // ── Free plan activation ───────────────────────────────────────────────
      if (isFree) {
        await purchaseLicense(purchasePayload);
        const storedPwd = localStorage.getItem("userHashedPassword") ?? "";
        if (storedPwd) await syncPasswordToLms(loggedInUser.email, storedPwd);
        localStorage.setItem("user", JSON.stringify({ ...loggedInUser, hasActiveLicense: true }));
        toast.success("Free plan activated successfully! 🎉");
        navigate("/payment-success?free=true");
        return;
      }

      // ── Paid plan / upgrade ────────────────────────────────────────────────
      const purchaseData = await purchaseLicense(purchasePayload);
      if (!purchaseData?.transactionId || !purchaseData?.userId)
        throw new Error("Transaction data missing from LMS");

      const { transactionId, userId } = purchaseData;

      // amount must be in paise (×100) for Razorpay
      const order = await createOrder({ userId, licenseId: lmsPlan.licenseId, billingCycle, amount: getTotal() * 100 });
      if (!order?.orderId) throw new Error("Failed to create Razorpay order");

      const razorpay = await loadRazorpay();
      if (!razorpay) { toast.error("Failed to load payment gateway."); return; }

      const rzp = new (window as any).Razorpay({
        key:      order.key,
        amount:   order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name:     "Hire2Onboard",
        description: `${lmsPlan.planName} Plan — ${getBillingText()}${isUpgrade ? " (Upgrade)" : ""}`,
        prefill:  { name: formData.companyName, email: loggedInUser.email, contact: formData.phone },
        theme:    { color: "#00B4D8" },
        handler: async (response: any) => {
          try {
            await verifyPayment({
              transactionId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_signature:  response.razorpay_signature,
            });
            // Sync password after paid activation / upgrade
            const storedPwd = localStorage.getItem("userHashedPassword") ?? "";
            if (storedPwd) await syncPasswordToLms(loggedInUser.email, storedPwd);
            localStorage.setItem("user", JSON.stringify({ ...loggedInUser, hasActiveLicense: true }));
            toast.success(`${isUpgrade ? "Plan upgraded" : "Payment successful"}! Your subscription is now active. 🎉`);
            navigate(`/payment-success?txn=${transactionId}`);
          } catch (err) {
            toast.error(`Payment verification failed. Contact support with ID: ${transactionId}`);
          }
        },
        modal: {
          ondismiss: () => toast.info("Payment was cancelled. You can try again anytime."),
        },
      });
      rzp.open();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setActivating(false);
    }
  };

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F0F7FF" }}>
        <div className="text-center">
          <div
            className="w-12 h-12 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-4"
            style={{ borderColor: "#00B4D8", borderTopColor: "transparent" }}
          />
          <p style={{ color: "#475569" }}>Loading plan details…</p>
        </div>
      </div>
    );
  }

  if (!lmsPlan) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F0F7FF" }}>
        <div className="text-center bg-white rounded-2xl p-10 shadow-lg" style={{ border: "1px solid #E2EEF9" }}>
          <p className="text-lg font-bold mb-4" style={{ color: "#0D2244" }}>Plan not found</p>
          <Button onClick={() => navigate("/")} style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)", color: "#fff" }}>
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: "#F0F7FF" }}>

      {/* ── Plan Guard / Upgrade Modal ── */}
      {showUpgradeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(13,34,68,0.55)", backdropFilter: "blur(6px)" }}
        >
          <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center shadow-2xl" style={{ border: "1px solid #E2EEF9" }}>

            {/* ── Same-plan ── */}
            {modalKind === "same-plan" && (
              <>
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
                  You already have an active <strong>{existingPlanName}</strong> plan. You cannot purchase the same plan again. Please go back and choose a higher-tier plan to upgrade.
                </p>
                <button
                  onClick={() => navigate(-1)}
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
                  style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}
                >
                  Go Back to Plans
                </button>
              </>
            )}

            {/* ── Downgrade ── */}
            {modalKind === "downgrade" && (
              <>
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
                  You currently have an active <strong>{existingPlanName}</strong> plan.
                </p>
                <p className="text-sm mb-6" style={{ color: "#475569" }}>
                  Switching to a lower-tier plan is not permitted while your plan is active. Please go back and choose a higher-tier plan to upgrade.
                </p>
                <button
                  onClick={() => navigate(-1)}
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
                  style={{ background: "linear-gradient(135deg,#EF4444,#DC2626)" }}
                >
                  Go Back to Plans
                </button>
              </>
            )}

            {/* ── Upgrade ── */}
            {modalKind === "upgrade" && (
              <>
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ background: "rgba(124,58,237,0.10)" }}
                >
                  <ArrowUp className="w-8 h-8" style={{ color: "#7C3AED" }} />
                </div>
                <h3 className="text-xl font-extrabold mb-2" style={{ color: "#0D2244" }}>
                  Upgrade Your Plan
                </h3>
                <p className="text-sm mb-1" style={{ color: "#475569" }}>
                  You currently have an active <strong>{existingPlanName}</strong> plan.
                </p>
                <p className="text-sm mb-6" style={{ color: "#475569" }}>
                  Proceeding will upgrade you to <strong>{lmsPlan?.planName}</strong>. Your existing plan will be replaced immediately upon payment.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => navigate(-1)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all hover:bg-gray-50"
                    style={{ border: "1.5px solid #E2EEF9", color: "#475569" }}
                  >
                    Go Back
                  </button>
                  <button
                    onClick={() => setShowUpgradeModal(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
                    style={{ background: "linear-gradient(135deg,#7C3AED,#6D28D9)" }}
                  >
                    Continue Upgrade
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div
        className="sticky top-0 z-40"
        style={{
          background: "rgba(255,255,255,0.92)",
          borderBottom: "1px solid #E2EEF9",
          boxShadow: "0 1px 12px rgba(13,34,68,0.06)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium transition-colors"
            style={{ color: "#475569" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#0096B7"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#475569"; }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}
            >
              RM
            </div>
            <span className="font-bold text-sm hidden sm:block" style={{ color: "#0D2244" }}>
              Hire2Onboard
            </span>
            {isUpgrade && (
              <span
                className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                style={{ background: "linear-gradient(135deg,#7C3AED,#6D28D9)" }}
              >
                UPGRADE
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#94A3B8" }}>
            <Lock className="h-3.5 w-3.5" />
            Secure Checkout
          </div>
        </div>
      </div>

      {/* ── Main ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Steps breadcrumb */}
        <div className="flex items-center gap-3 mb-8 text-xs font-semibold" style={{ color: "#94A3B8" }}>
          {["Plan Selected", "Billing Info", "Payment"].map((step, i) => (
            <span key={step} className="flex items-center gap-2">
              {i > 0 && <span>›</span>}
              <span style={{ color: i === 1 ? "#0096B7" : i === 0 ? "#0D2244" : "#CBD5E1" }}>
                {step}
              </span>
            </span>
          ))}
        </div>

        {/* Upgrade notice banner */}
        {isUpgrade && !showUpgradeModal && (
          <div
            className="mb-6 rounded-xl px-5 py-3.5 flex items-center gap-3"
            style={{ background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.20)" }}
          >
            <ArrowUp className="h-4 w-4 flex-shrink-0" style={{ color: "#7C3AED" }} />
            <p className="text-sm" style={{ color: "#5B21B6" }}>
              Upgrading <strong>{existingPlanName}</strong> → <strong>{lmsPlan.planName}</strong>.
              Your current plan will be replaced on successful payment.
            </p>
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_360px] gap-8">

          {/* ── LEFT COLUMN ── */}
          <div className="space-y-6">

            {/* Plan summary card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1.5px solid #E2EEF9" }}>
              <div className="flex items-center gap-2 mb-5">
                <span
                  className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}
                >1</span>
                <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: "#0D2244" }}>
                  {isUpgrade ? "Upgrading To" : "Selected Plan"}
                </h2>
              </div>
              <div
                className="flex items-center justify-between p-4 rounded-xl"
                style={{ background: "#F0F7FF", border: "1px solid #E2EEF9" }}
              >
                <div>
                  <p className="font-extrabold text-lg" style={{ color: "#0D2244" }}>{lmsPlan.planName}</p>
                  <p className="text-xs mt-0.5" style={{ color: "#94A3B8" }}>
                    {lmsPlan.includedUsers} user{lmsPlan.includedUsers !== 1 ? "s" : ""} included
                  </p>
                  {isUpgrade && (
                    <p className="text-xs mt-1 font-semibold" style={{ color: "#7C3AED" }}>
                      ↑ Upgrading from {existingPlanName}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  {isFree ? (
                    <>
                      <div className="text-2xl font-extrabold" style={{ color: "#059669" }}>₹0</div>
                      <div className="text-xs" style={{ color: "#34D399" }}>forever free</div>
                    </>
                  ) : (
                    <>
                      <div className="text-2xl font-extrabold" style={{ color: "#0096B7" }}>
                        ₹{lmsPlan.pricePerUser.toLocaleString("en-IN")}
                      </div>
                      <div className="text-xs" style={{ color: "#94A3B8" }}>
                        {lmsPlan.pricePerUserPerDay !== undefined ? "/user/day" : "/user/month"}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Billing form */}
            <div className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1.5px solid #E2EEF9" }}>
              <div className="flex items-center gap-2 mb-5">
                <span
                  className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}
                >2</span>
                <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: "#0D2244" }}>
                  Billing Information
                </h2>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-4">

                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>
                      Company Name *
                    </Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#94A3B8" }} />
                      <Input
                        placeholder="Enter your company name"
                        value={formData.companyName}
                        onChange={(e) => handleInputChange("companyName", e.target.value)}
                        className="pl-9 h-10 rounded-xl text-sm"
                        style={{ borderColor: "#E2EEF9", background: "#F8FBFF" }}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>
                      Email Address *
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#94A3B8" }} />
                      <Input
                        type="email" value={formData.email} readOnly
                        className="pl-9 h-10 rounded-xl text-sm"
                        style={{ borderColor: "#E2EEF9", background: "#F0F5FA", color: "#94A3B8", cursor: "not-allowed" }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>
                      Phone Number *
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#94A3B8" }} />
                      <Input
                        type="tel" placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        className="pl-9 h-10 rounded-xl text-sm"
                        style={{ borderColor: "#E2EEF9", background: "#F8FBFF" }}
                        required
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>
                      Address *
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#94A3B8" }} />
                      <Input
                        placeholder="Street address"
                        value={formData.address}
                        onChange={(e) => handleInputChange("address", e.target.value)}
                        className="pl-9 h-10 rounded-xl text-sm"
                        style={{ borderColor: "#E2EEF9", background: "#F8FBFF" }}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>City *</Label>
                    <Input
                      placeholder="City" value={formData.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      className="h-10 rounded-xl text-sm"
                      style={{ borderColor: "#E2EEF9", background: "#F8FBFF" }}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>State *</Label>
                    <Input
                      placeholder="State" value={formData.state}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                      className="h-10 rounded-xl text-sm"
                      style={{ borderColor: "#E2EEF9", background: "#F8FBFF" }}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>Pincode *</Label>
                    <Input
                      placeholder="400001" value={formData.pincode}
                      onChange={(e) => handleInputChange("pincode", e.target.value)}
                      className="h-10 rounded-xl text-sm"
                      style={{ borderColor: "#E2EEF9", background: "#F8FBFF" }}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wide" style={{ color: "#475569" }}>
                      GST Number <span className="normal-case font-normal" style={{ color: "#94A3B8" }}>(Optional)</span>
                    </Label>
                    <Input
                      placeholder="22AAAAA0000A1Z5" value={formData.gstNumber}
                      onChange={(e) => handleInputChange("gstNumber", e.target.value)}
                      className="h-10 rounded-xl text-sm"
                      style={{ borderColor: "#E2EEF9", background: "#F8FBFF" }}
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={activating}
                    className="flex items-center gap-2 px-7 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{
                      background: isFree
                        ? "linear-gradient(135deg,#10B981,#059669)"
                        : isUpgrade
                          ? "linear-gradient(135deg,#7C3AED,#6D28D9)"
                          : "linear-gradient(135deg,#00B4D8,#0096B7)",
                      boxShadow: isFree
                        ? "0 4px 14px rgba(16,185,129,0.30)"
                        : isUpgrade
                          ? "0 4px 14px rgba(124,58,237,0.35)"
                          : "0 4px 14px rgba(0,180,216,0.35)",
                    }}
                  >
                    {isFree ? (
                      <><Gift className="h-4 w-4" />{activating ? "Activating…" : "Activate Free Plan"}</>
                    ) : isUpgrade ? (
                      <><ArrowUp className="h-4 w-4" />{activating ? "Processing…" : "Upgrade Plan"}</>
                    ) : (
                      <><CreditCard className="h-4 w-4" />{activating ? "Processing…" : "Proceed to Payment"}</>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-6 py-2">
              {[
                { icon: <Lock className="h-3.5 w-3.5" />, label: "SSL Secured" },
                { icon: <ShieldCheck className="h-3.5 w-3.5" />, label: "256-bit Encryption" },
                { icon: <BadgeCheck className="h-3.5 w-3.5" />, label: "PCI Compliant" },
              ].map(({ icon, label }) => (
                <div key={label} className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#94A3B8" }}>
                  {icon}{label}
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT COLUMN — Order Summary ── */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg" style={{ border: "1.5px solid #E2EEF9" }}>
              {/* Header */}
              <div
                className="px-6 py-5"
                style={{
                  background: isFree
                    ? "linear-gradient(135deg,#10B981,#059669)"
                    : isUpgrade
                      ? "linear-gradient(135deg,#7C3AED,#6D28D9)"
                      : "linear-gradient(135deg,#0D2244,#1E3A5F)",
                }}
              >
                <p className="text-xs font-bold uppercase tracking-widest mb-3 text-white/60">Order Summary</p>
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                    {lmsPlan.planName}
                  </span>
                  <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                    {isFree ? "Free Forever" : getBillingText()}
                  </span>
                  {isUpgrade && (
                    <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                      Upgrade
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-white/60 text-xs">
                  <Users className="h-3.5 w-3.5" />
                  Includes {lmsPlan.includedUsers} user{lmsPlan.includedUsers !== 1 ? "s" : ""}
                </div>
              </div>

              <div className="px-6 py-5 space-y-5">
                {/* Billing cycle picker */}
                {!isFree && (
                  <>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide mb-2.5" style={{ color: "#94A3B8" }}>
                        Billing Cycle
                      </p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {cycles.map((cycle) => {
                          const pct      = lmsPlan?.discountConfig?.[cycle] ?? 0;
                          const isActive = billingCycle === cycle;
                          return (
                            <button
                              key={cycle}
                              type="button"
                              onClick={() => setBillingCycle(cycle)}
                              className="rounded-xl py-2 px-1 text-center transition-all text-[11px] font-bold border"
                              style={
                                isActive
                                  ? { background: "linear-gradient(135deg,#00B4D8,#0096B7)", borderColor: "#00B4D8", color: "#fff" }
                                  : { background: "#F8FBFF", borderColor: "#E2EEF9", color: "#64748B" }
                              }
                            >
                              {cycleLabels[cycle]}
                              {pct > 0 && (
                                <span
                                  className="block text-[10px] mt-0.5 font-medium"
                                  style={{ color: isActive ? "#BAE6FD" : "#10B981" }}
                                >
                                  -{pct}%
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {isFree ? (
                  <div className="space-y-4">
                    <div
                      className="rounded-xl px-4 py-5 text-center"
                      style={{ background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.20)" }}
                    >
                      <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: "#059669" }}>
                        Total Due Today
                      </p>
                      <p className="text-5xl font-extrabold" style={{ color: "#059669" }}>₹0</p>
                      <p className="text-xs mt-2" style={{ color: "#34D399" }}>No credit card required</p>
                    </div>
                    <div className="space-y-2">
                      {["No payment required", "Instant activation", "Cancel anytime"].map((t) => (
                        <p key={t} className="text-xs flex items-center gap-1.5" style={{ color: "#64748B" }}>
                          <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#10B981" }} />
                          {t}
                        </p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-sm">
                        <span style={{ color: "#475569" }}>
                          {lmsPlan.pricePerUserPerDay !== undefined ? "Rate per user/day" : "Rate per user/month"}
                        </span>
                        <span className="font-semibold" style={{ color: "#0D2244" }}>
                          ₹{lmsPlan.pricePerUser.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span style={{ color: "#475569" }}>
                          Users {lmsPlan.minUsers ? `(min ${lmsPlan.minUsers})` : ""}
                        </span>
                        {lmsPlan.pricePerUserPerDay !== undefined ? (
                          <input
                            type="number"
                            min={lmsPlan.minUsers ?? 1}
                            value={numUsers}
                            onChange={(e) => setNumUsers(Math.max(lmsPlan.minUsers ?? 1, Number(e.target.value)))}
                            className="w-20 text-right font-semibold rounded-lg border px-2 py-0.5 text-sm focus:outline-none focus:border-cyan-400"
                            style={{ borderColor: "#E2EEF9", color: "#0D2244", background: "#F8FBFF" }}
                          />
                        ) : (
                          <span className="font-semibold" style={{ color: "#0D2244" }}>×{lmsPlan.includedUsers}</span>
                        )}
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span style={{ color: "#475569" }}>Billing period</span>
                        <span className="font-semibold" style={{ color: "#0D2244" }}>{getBillingPeriod()}</span>
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-sm">
                        <span style={{ color: "#475569" }}>Subtotal</span>
                        <span className="font-semibold" style={{ color: "#0D2244" }}>₹{getSubtotal().toLocaleString("en-IN")}</span>
                      </div>
                      {getSavingsPercent() > 0 && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-medium" style={{ color: "#059669" }}>Discount ({getSavingsPercent()}%)</span>
                          <span className="font-bold" style={{ color: "#059669" }}>-₹{getDiscount().toLocaleString("en-IN")}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-sm">
                        <span style={{ color: "#475569" }}>GST (18%)</span>
                        <span className="font-semibold" style={{ color: "#0D2244" }}>₹{getTax().toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                    <div
                      className="rounded-xl px-4 py-3.5 flex items-center justify-between"
                      style={{ background: isUpgrade ? "#7C3AED" : "#0D2244" }}
                    >
                      <span className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.65)" }}>
                        {isUpgrade ? "Upgrade Amount" : "Total Amount"}
                      </span>
                      <span className="text-2xl font-extrabold text-white">₹{getTotal().toLocaleString("en-IN")}</span>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        "Secure payment processing",
                        isUpgrade ? "Existing plan replaced instantly" : "Money-back guarantee",
                        "Cancel anytime",
                      ].map((t) => (
                        <p key={t} className="text-xs flex items-center gap-1.5" style={{ color: "#64748B" }}>
                          <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#10B981" }} />
                          {t}
                        </p>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}