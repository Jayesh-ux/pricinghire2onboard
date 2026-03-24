import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle2, Download, ArrowRight, XCircle } from "lucide-react";
import { getTransactionDetails, downloadInvoice } from "../api/payment";
import { toast } from "react-toastify";

export function PaymentSuccess() {
  const [params]        = useSearchParams();
  const transactionId   = params.get("txn");
  const isFree          = params.get("free") === "true";
  const [loading, setLoading]           = useState(true);
  const [transaction, setTransaction]   = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isFree) { setLoading(false); return; }
    if (!transactionId) { setLoading(false); return; }
    const fetchTransaction = async () => {
      try {
        const data = await getTransactionDetails(transactionId);
        setTransaction(data);
        toast.success("Payment confirmed! Your subscription is now active.");
      } catch (err) {
        console.error("Failed to load transaction", err);
        toast.error("Could not load transaction details. Please contact support.");
      } finally {
        setLoading(false);
      }
    };
    fetchTransaction();
  }, [transactionId, isFree]);

  const handleDownloadInvoice = () => {
    if (!transactionId) { toast.error("Transaction ID not found."); return; }
    downloadInvoice(transactionId);
    toast.info("Downloading your invoice…");
  };

  // ── Shared wrappers ──────────────────────────────────────────────────────
  const PageWrap = ({ children }: { children: React.ReactNode }) => (
    <div
      className="min-h-screen py-12 flex items-center justify-center"
      style={{ background: "linear-gradient(180deg,#F0F7FF 0%,#fff 100%)" }}
    >
      <div className="container mx-auto px-4 max-w-lg">
        {children}
      </div>
    </div>
  );

  const Card = ({ children }: { children: React.ReactNode }) => (
    <div
      className="bg-white rounded-3xl overflow-hidden shadow-2xl"
      style={{ border: "1.5px solid #E2EEF9", boxShadow: "0 24px 60px rgba(0,180,216,0.10)" }}
    >
      {/* RM accent bar */}
      <div className="h-1" style={{ background: "linear-gradient(90deg,#00B4D8,#0096B7,#0D2244)" }} />
      {children}
    </div>
  );

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <PageWrap>
        <div className="text-center py-20">
          <div
            className="w-12 h-12 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: "#00B4D8", borderTopColor: "transparent" }}
          />
          <p style={{ color: "#475569" }}>Loading payment details…</p>
        </div>
      </PageWrap>
    );
  }

  // ── Free plan success ────────────────────────────────────────────────────
  if (isFree) {
    return (
      <PageWrap>
        <Card>
          <div className="px-8 pt-12 pb-10 text-center space-y-8">
            {/* Success icon */}
            <div className="flex justify-center">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg,#D1FAE5,#A7F3D0)" }}
              >
                <CheckCircle2 className="h-12 w-12" style={{ color: "#059669" }} />
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold mb-2" style={{ color: "#0D2244" }}>
                Welcome to Recruitment Module!
              </h1>
              <p style={{ color: "#475569" }}>Your free plan is now active</p>
            </div>

            {/* Plan details */}
            <div
              className="rounded-2xl px-6 py-5 text-left space-y-3"
              style={{ background: "#F0F7FF", border: "1px solid #E2EEF9" }}
            >
              <h3 className="font-bold text-sm" style={{ color: "#0D2244" }}>Plan Details</h3>
              {[
                { label: "Plan",   value: "Free Plan" },
                { label: "Amount", value: "₹0.00" },
                { label: "Status", value: "Active", green: true },
                {
                  label: "Date",
                  value: new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }),
                },
              ].map(({ label, value, green }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span style={{ color: "#94A3B8" }}>{label}</span>
                  <span
                    className="font-semibold"
                    style={{ color: green ? "#059669" : "#0D2244" }}
                  >
                    {green ? value.toUpperCase() : value}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="space-y-3">
              <button
                className="w-full py-3 rounded-xl text-white font-bold text-sm transition-all hover:-translate-y-0.5 hover:opacity-90"
                style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)", boxShadow: "0 4px 14px rgba(0,180,216,0.35)" }}
                onClick={() => navigate("/tutorials")}
              >
                Start Tutorial
                <ArrowRight className="inline ml-2 h-4 w-4" />
              </button>
            </div>

            <p className="text-xs pt-4 border-t" style={{ borderColor: "#E2EEF9", color: "#94A3B8" }}>
              Questions? Email{" "}
              <a href="mailto:info@averlonworld.com" className="hover:underline" style={{ color: "#00B4D8" }}>
                info@averlonworld.com
              </a>
            </p>
          </div>
        </Card>

        <p className="mt-6 text-center text-sm" style={{ color: "#94A3B8" }}>
          🎉 Welcome aboard! Check your email for login credentials and next steps.
        </p>
      </PageWrap>
    );
  }

  // ── Transaction not found ────────────────────────────────────────────────
  if (!transaction) {
    return (
      <PageWrap>
        <Card>
          <div className="px-8 pt-12 pb-10 text-center space-y-6">
            <div className="flex justify-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ background: "rgba(239,68,68,0.10)" }}
              >
                <XCircle className="h-10 w-10" style={{ color: "#EF4444" }} />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-extrabold mb-2" style={{ color: "#0D2244" }}>Transaction Not Found</h2>
              <p className="text-sm" style={{ color: "#475569" }}>
                We couldn't find the transaction. If you've made a payment, please contact support.
              </p>
            </div>
            <button
              onClick={() => navigate("/")}
              className="px-8 py-3 rounded-xl text-white font-bold text-sm"
              style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}
            >
              Go to Home
            </button>
          </div>
        </Card>
      </PageWrap>
    );
  }

  // ── Paid plan success ────────────────────────────────────────────────────
  return (
    <PageWrap>
      <Card>
        <div className="px-8 pt-12 pb-10 text-center space-y-8">
          {/* Success icon */}
          <div className="flex justify-center">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#D1FAE5,#A7F3D0)" }}
            >
              <CheckCircle2 className="h-12 w-12" style={{ color: "#059669" }} />
            </div>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold mb-2" style={{ color: "#0D2244" }}>
              Payment Successful!
            </h1>
            <p style={{ color: "#475569" }}>Your subscription is now active</p>
          </div>

          {/* Order details */}
          <div
            className="rounded-2xl px-6 py-5 text-left space-y-3"
            style={{ background: "#F0F7FF", border: "1px solid #E2EEF9" }}
          >
            <h3 className="font-bold text-sm" style={{ color: "#0D2244" }}>Order Details</h3>
            {[
              { label: "Plan",   value: transaction.plan },
              { label: "Amount", value: `₹${(transaction.amount / 1).toFixed(2)}` },
              { label: "Status", value: transaction.status, green: true },
              {
                label: "Date",
                value: new Date(transaction.createdAt).toLocaleDateString("en-IN", {
                  year: "numeric", month: "long", day: "numeric",
                }),
              },
            ].map(({ label, value, green }) => (
              <div key={label} className="flex justify-between text-sm">
                <span style={{ color: "#94A3B8" }}>{label}</span>
                <span
                  className="font-semibold"
                  style={{ color: green ? "#059669" : "#0D2244" }}
                >
                  {green ? String(value).toUpperCase() : value}
                </span>
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div className="space-y-3">
            <button
              onClick={handleDownloadInvoice}
              className="w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:bg-gray-50"
              style={{ border: "1.5px solid #E2EEF9", color: "#0D2244" }}
            >
              <Download className="h-4 w-4" />
              Download Invoice
            </button>
            <button
              className="w-full py-3 rounded-xl text-white font-bold text-sm transition-all hover:-translate-y-0.5 hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)", boxShadow: "0 4px 14px rgba(0,180,216,0.35)" }}
              onClick={() => navigate("/tutorials")}
            >
              Start Tutorial
              <ArrowRight className="inline ml-2 h-4 w-4" />
            </button>
          </div>

          <div className="text-xs pt-4 border-t space-y-1" style={{ borderColor: "#E2EEF9", color: "#94A3B8" }}>
            <p>Transaction ID: {transaction.transactionId}</p>
            <p>
              Questions? Email{" "}
              <a href="mailto:info@averlonworld.com" className="hover:underline" style={{ color: "#00B4D8" }}>
                info@averlonworld.com
              </a>
            </p>
          </div>
        </div>
      </Card>

      <p className="mt-6 text-center text-sm" style={{ color: "#94A3B8" }}>
        🎉 Welcome to Recruitment Module! Check your email for login credentials and next steps.
      </p>
    </PageWrap>
  );
}
