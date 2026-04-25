import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logoImage from "./assets/footer logo.png";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { Mail, Lock, ShieldCheck, User, Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import {
  syncCustomer,
  checkCustomerExists,
  loginCustomer,
  getActiveLicense,
  syncPasswordToLMS,
} from "../api/customerSync";
import axios from "axios";

const HRMS_API = axios.create({
  baseURL: "http://localhost:8000",
  headers: { "Content-Type": "application/json" }
});

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdminLogin: (type: "admin" | "customer", name: string) => void;
  onLoginSuccess?: () => void;
  onNavigateToPricing?: () => void;
}

function getStrengthScore(pw: string) {
  return [pw.length >= 8, /[A-Z]/.test(pw), /[a-z]/.test(pw), /[0-9]/.test(pw)].filter(Boolean).length;
}

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const checks = [
    { label: "8+ chars",  ok: password.length >= 8 },
    { label: "Uppercase", ok: /[A-Z]/.test(password) },
    { label: "Lowercase", ok: /[a-z]/.test(password) },
    { label: "Number",    ok: /[0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const barColor = score <= 1 ? "#f87171" : score === 2 ? "#fb923c" : score === 3 ? "#facc15" : "#4ade80";
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][score];
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <div style={{ display: "flex", flex: 1, gap: 4 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i <= score ? barColor : "#E2EEF9", transition: "background 0.25s" }} />
          ))}
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: barColor, minWidth: 36 }}>{strengthLabel}</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {checks.map((c) => (
          <span key={c.label} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, border: `1px solid ${c.ok ? "#00B4D8" : "#E2EEF9"}`, background: c.ok ? "rgba(0,180,216,0.08)" : "transparent", color: c.ok ? "#0096B7" : "#94a3b8", fontWeight: 600, transition: "all 0.2s" }}>
            {c.ok ? "✓ " : ""}{c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Field({ label, icon, type = "text", value, onChange, placeholder, hasError, rightSlot, style }: {
  label: string; icon: React.ReactNode; type?: string; value: string;
  onChange: (v: string) => void; placeholder?: string; hasError?: boolean;
  rightSlot?: React.ReactNode; style?: React.CSSProperties;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 12, ...style }}>
      <label className="rm-label">{label}</label>
      <div style={{ position: "relative" }}>
        <span className="rm-input-icon">{icon}</span>
        <input
          type={type} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          autoComplete="off" className={`rm-input${hasError ? " err" : ""}`}
          style={{
            paddingRight: rightSlot ? 34 : 12,
            borderColor: hasError ? "#ef4444" : focused ? "#00B4D8" : "#E2EEF9",
            boxShadow: focused ? "0 0 0 3px rgba(0,180,216,0.10)" : hasError ? "0 0 0 3px rgba(239,68,68,0.10)" : "none",
          }}
        />
        {rightSlot && (
          <div style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", display: "flex", alignItems: "center" }}>
            {rightSlot}
          </div>
        )}
      </div>
    </div>
  );
}

const FREE_EMAIL_DOMAINS = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "mail.com", "icloud.com", "aol.com", "protonmail.com", "yandex.com"];

function isFreeEmail(email: string): boolean {
  if (!email || !email.includes("@")) return false;
  const domain = email.split("@")[1]?.toLowerCase();
  return FREE_EMAIL_DOMAINS.includes(domain);
}

export function LoginModal({ open, onOpenChange, onAdminLogin, onLoginSuccess, onNavigateToPricing }: LoginModalProps) {
  const navigate = useNavigate();

  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [confirm, setConfirm]           = useState("");
  const [name, setName]                 = useState("");
  const [company, setCompany]           = useState("");
  const [isSignUp, setIsSignUp]         = useState(false);
  const [loading, setLoading]           = useState(false);
  const [hasError, setHasError]         = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPw, setShowPw]             = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);

  const showCompanyField = isSignUp && isFreeEmail(email);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        setEmail(""); setPassword(""); setConfirm(""); setName("");
        setHasError(false); setErrorMessage("");
        setShowPw(false); setShowConfirm(false);
      }, 200);
    }
  }, [open]);

  const passwordsMatch     = confirm.length > 0 && password === confirm;
  const confirmBorderColor = confirm.length === 0 ? "#E2EEF9" : passwordsMatch ? "#86efac" : "#fca5a5";
  const strengthScore      = getStrengthScore(password);
  const passwordValid      = strengthScore === 4;

  // Persist user to localStorage and fire event so Navbar updates immediately
  const persistUserAndNotify = (
    customerName: string,
    customerEmail: string,
    customerId: string,
    hasActiveLicense: boolean
  ) => {
    localStorage.setItem("user", JSON.stringify({
      name: customerName,
      email: customerEmail,
      customerId,
      hasActiveLicense,
    }));
    localStorage.setItem("hasActiveLicense", String(hasActiveLicense));
    window.dispatchEvent(new Event("userLoginStatusChanged"));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasError(false);
    setErrorMessage("");
    if (!email || !password) { toast.error("Email and password are required"); return; }

    setLoading(true);
    try {

      /* ══════════ SIGN IN ══════════ */
      if (!isSignUp) {
        // Use HRMS backend for business emails (not free email providers)
        // Free email users go through LMS flow instead
        if (!isFreeEmail(email)) {
          try {
            const hrmsRes = await HRMS_API.post("/api/auth/login", { email, password });
            if (hrmsRes.data.access_token) {
              localStorage.setItem("token", hrmsRes.data.access_token);
              const userWithLicense = {
                ...hrmsRes.data.user,
                hasActiveLicense: true
              };
              localStorage.setItem("user", JSON.stringify(userWithLicense));
              localStorage.setItem("hasActiveLicense", "true");
              sessionStorage.setItem("currentUser", JSON.stringify(userWithLicense));
              window.dispatchEvent(new Event("userLoginStatusChanged"));
              onAdminLogin("admin", hrmsRes.data.user.name || "Admin");
              onOpenChange(false);
              onLoginSuccess?.();
              setLoading(false);
              return;
            }
          } catch (hrmsError: any) {
            console.error("HRMS Login error:", hrmsError);
            toast.error("Invalid credentials");
            setHasError(true);
            setErrorMessage("Invalid credentials");
            setLoading(false);
            return;
          }
        }

        // Normal customer login via LMS
        const exists = await checkCustomerExists(email);
        if (!exists) {
          toast.error("Account not found. Please create an account.");
          setIsSignUp(true); setHasError(true); setErrorMessage("Account not found");
          setLoading(false); return;
        }

        const loginRes = await loginCustomer({ email, password });
        if (!loginRes.success) {
          setHasError(true); setErrorMessage("Invalid credentials");
          toast.error("Invalid password. Please try again.");
          setLoading(false); return;
        }

        if (!loginRes.customer) {
          setHasError(true); setErrorMessage("Login failed. Please try again.");
          toast.error("Login failed. Please try again.");
          setLoading(false); return;
        }

        const hasActiveLicense = await getActiveLicense(loginRes.customer.email);

        persistUserAndNotify(
          loginRes.customer.name,
          loginRes.customer.email,
          loginRes.customer.customerId,
          hasActiveLicense,
        );

        onAdminLogin("admin", loginRes.customer.name);
        onOpenChange(false);
        onLoginSuccess?.();
        setEmail(""); setPassword(""); setName(""); setIsSignUp(false); setShowPw(false);

        toast.success(`Welcome back, ${loginRes.customer.name}! 🎉`);
        if (!hasActiveLicense) {
          toast.info("Please purchase a plan to continue", { onClick: () => onNavigateToPricing?.() });
        } else {
          toast.success("Access your dashboard from user menu");
        }
        return;
      }

      /* ══════════ SIGN UP ══════════ */
      if (!name)          { toast.error("Name is required"); setLoading(false); return; }
      if (!passwordValid) { toast.error("Password does not meet requirements"); setLoading(false); return; }
      if (!passwordsMatch){ toast.error("Passwords do not match"); setLoading(false); return; }
      if (isFreeEmail(email) && !company.trim()) { toast.error("Company name is required for free email domains"); setLoading(false); return; }

      const exists = await checkCustomerExists(email);
      if (exists) {
        toast.error("Account already exists. Please sign in.");
        setIsSignUp(false); setLoading(false); return;
      }

      // Create user in HRMS backend first (this handles company requirement)
      try {
        const derivedCompany = isFreeEmail(email) ? company.trim() : null;
        await HRMS_API.post("/api/auth/signup", {
          email,
          password,
          name,
          company: derivedCompany,
          role: "Recruiter"
        });
      } catch (hrmsError: any) {
        console.error("HRMS signup error:", hrmsError);
        if (hrmsError.response?.status === 400 && hrmsError.response.data?.detail?.includes("Company name required")) {
          toast.error("Company name is required for free email domains");
          setLoading(false);
          return;
        }
      }

      // Sync to LMS (customer creation)
      await syncCustomer({ name, email, source: "RecruitmentModule", password });

      // Sync hashed password to LMS so user can log in via LMS portal too
      await syncPasswordToLMS(email, password);

      toast.success("Account created! Please sign in to continue.");
      resetAndToggle(false);

    } catch (err: any) {
      setHasError(true);
      const msg = err?.response?.status === 401 ? "Invalid credentials" : "Something went wrong";
      setErrorMessage(msg);
      toast.error(err?.message || msg);
    } finally {
      setLoading(false);
    }
  };

  const resetAndToggle = (signUp: boolean) => {
    setIsSignUp(signUp); setHasError(false); setErrorMessage("");
    setPassword(""); setConfirm(""); setName(""); setCompany(""); setShowPw(false); setShowConfirm(false);
  };

  const EyeBtn = ({ show, onToggle }: { show: boolean; onToggle: () => void }) => (
    <button type="button" onClick={onToggle} className="rm-eye-btn">
      {show ? <EyeOff size={13} /> : <Eye size={13} />}
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 border-0 shadow-2xl overflow-hidden sm:max-w-sm rounded-2xl">
        <style>{`
          .rm-modal-header { background: linear-gradient(135deg, #00B4D8 0%, #0096B7 40%, #0D2244 100%); padding: 20px 22px 18px; position: relative; }
          .rm-accent-bar { position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); }
          .rm-logo { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
          .rm-title { font-size: 18px; font-weight: 800; color: white; margin: 0 0 3px; letter-spacing: -0.02em; }
          .rm-sub   { font-size: 11.5px; color: rgba(255,255,255,0.58); margin: 0; }
          .rm-body  { background: #F0F5FA; padding: 18px 16px 22px; }
          .rm-card  { background: white; border-radius: 12px; border: 1px solid #E2EEF9; padding: 16px; box-shadow: 0 2px 8px rgba(13,34,68,0.06); }
          .rm-hint  { font-size: 11px; color: #94a3b8; margin: 0 0 14px; }
          .rm-hint.err { color: #ef4444; font-weight: 700; }
          .rm-label { display: block; font-size: 10px; font-weight: 800; color: #334155; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 5px; }
          .rm-input-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #94a3b8; width: 13px; height: 13px; pointer-events: none; display: flex; align-items: center; }
          .rm-input { width: 100%; box-sizing: border-box; padding: 8px 12px 8px 30px; background: #F8FBFF; border: 1.5px solid #E2EEF9; border-radius: 9px; font-size: 13px; color: #0D2244; outline: none; transition: border-color 0.15s, box-shadow 0.15s; }
          .rm-input::placeholder { color: #B0C4D8; }
          .rm-input.err { border-color: #ef4444 !important; }
          .rm-input::-ms-reveal, .rm-input::-ms-clear { display: none !important; }
          .rm-input::-webkit-contacts-auto-fill-button, .rm-input::-webkit-credentials-auto-fill-button { display: none !important; }
          .rm-eye-btn { background: none; border: none; cursor: pointer; padding: 0; color: #94a3b8; display: flex; align-items: center; transition: color 0.15s; }
          .rm-eye-btn:hover { color: #0096B7; }
          .rm-submit { width: 100%; padding: 10px; background: linear-gradient(135deg, #00B4D8, #0096B7); color: white; border: none; border-radius: 9px; font-size: 13px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 7px; transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s; margin-top: 14px; box-shadow: 0 4px 14px rgba(0,180,216,0.35); letter-spacing: 0.01em; }
          .rm-submit:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,180,216,0.50); }
          .rm-submit:active:not(:disabled) { transform: translateY(0); }
          .rm-submit:disabled { opacity: 0.6; cursor: not-allowed; }
          .rm-toggle { text-align: center; margin-top: 14px; margin-bottom: 4px; }
          .rm-toggle-btn { background: none; border: none; font-size: 12px; font-weight: 600; color: #0D2244; cursor: pointer; padding: 0; }
          .rm-toggle-btn:hover { color: #0096B7; text-decoration: underline; }
          .rm-toggle-btn span { color: #00B4D8; }
          .rm-spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.4); border-top-color: white; border-radius: 50%; animation: rm-spin 0.7s linear infinite; }
          @keyframes rm-spin { to { transform: rotate(360deg); } }
          .rm-forgot-row { display: flex; justify-content: flex-end; margin-top: 4px; }
          .rm-forgot-link { background: none; border: none; font-size: 11px; font-weight: 700; color: #00B4D8; cursor: pointer; padding: 0; transition: color 0.15s; letter-spacing: 0.01em; }
          .rm-forgot-link:hover { color: #0096B7; text-decoration: underline; }
        `}</style>

        <VisuallyHidden.Root>
          <DialogTitle>{isSignUp ? "Create Your Account" : "Sign In"}</DialogTitle>
          <DialogDescription>Access your Hire2Onboard dashboard</DialogDescription>
        </VisuallyHidden.Root>

        <div className="rm-modal-header">
          <div className="rm-logo">
            <img src={logoImage} alt="Hire2Onboard" style={{ height: 32, objectFit: "contain" }} />
          </div>
          <h2 className="rm-title">{isSignUp ? "Create Your Account" : "Welcome Back"}</h2>
          <p className="rm-sub">{isSignUp ? "Sign up to get started with Hire2Onboard" : "Sign in to access your recruitment dashboard"}</p>
          <div className="rm-accent-bar" />
        </div>

        <div className="rm-body">
          <div className="rm-card">
            <p className={`rm-hint${hasError ? " err" : ""}`}>
              {hasError && errorMessage ? errorMessage : "Enter your credentials to continue"}
            </p>

            <form onSubmit={handleSubmit} autoComplete="off">
              <input type="text"     style={{ display: "none" }} autoComplete="username" readOnly />
              <input type="password" style={{ display: "none" }} autoComplete="current-password" readOnly />

              {isSignUp && <Field label="Full Name" icon={<User size={13} />} value={name} onChange={setName} placeholder="Your full name" />}

              <Field label="Email Address" icon={<Mail size={13} />} type="email" value={email}
                onChange={(v) => { setEmail(v); setHasError(false); setErrorMessage(""); }}
                placeholder="you@company.com" hasError={hasError} />

              {showCompanyField && (
                <Field label="Company Name" icon={<ShieldCheck size={13} />} value={company}
                  onChange={(v) => { setCompany(v); setHasError(false); setErrorMessage(""); }}
                  placeholder="Your company name" hasError={hasError} />
              )}

              <Field label="Password" icon={<Lock size={13} />} type={showPw ? "text" : "password"} value={password}
                onChange={(v) => { setPassword(v); setHasError(false); setErrorMessage(""); }}
                placeholder="••••••••" hasError={hasError} style={{ marginBottom: 0 }}
                rightSlot={<EyeBtn show={showPw} onToggle={() => setShowPw((v) => !v)} />} />

              {/* ── Forgot Password link — login mode only ── */}
              {!isSignUp && (
                <div className="rm-forgot-row">
                  <button
                    type="button"
                    className="rm-forgot-link"
                    onClick={() => { onOpenChange(false); navigate("/forgot-password"); }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {isSignUp && <PasswordStrength password={password} />}

              {isSignUp && (
                <div style={{ marginTop: 12 }}>
                  <label className="rm-label">Confirm Password</label>
                  <div style={{ position: "relative" }}>
                    <span className="rm-input-icon"><Lock size={13} /></span>
                    <input type={showConfirm ? "text" : "password"} value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Repeat password" autoComplete="new-password" className="rm-input"
                      style={{ paddingRight: 34, borderColor: confirmBorderColor, boxShadow: confirm.length > 0 ? `0 0 0 3px ${passwordsMatch ? "rgba(134,239,172,0.2)" : "rgba(252,165,165,0.2)"}` : "none", WebkitAppearance: "none" as any }} />
                    <button type="button" onClick={() => setShowConfirm((v) => !v)} className="rm-eye-btn"
                      style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)" }}>
                      {showConfirm ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>
                  {confirm.length > 0 && (
                    <p style={{ fontSize: 11, fontWeight: 600, marginTop: 5, color: passwordsMatch ? "#16a34a" : "#dc2626" }}>
                      {passwordsMatch ? "✓ Passwords match" : "✗ Passwords do not match"}
                    </p>
                  )}
                </div>
              )}

              <button type="submit" className="rm-submit" disabled={loading}>
                {loading ? <><div className="rm-spinner" />Processing…</> : <><ShieldCheck style={{ width: 15, height: 15 }} />{isSignUp ? "Create Account" : "Sign In"}</>}
              </button>
            </form>
          </div>

          <div className="rm-toggle">
            <button type="button" onClick={() => resetAndToggle(!isSignUp)} className="rm-toggle-btn">
              {isSignUp ? <>Already have an account? <span>Sign in</span></> : <>Don't have an account? <span>Sign up</span></>}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}