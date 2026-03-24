import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { Mail, Lock, ShieldCheck, User, Eye, EyeOff, X } from "lucide-react";
import { toast } from "react-toastify";
import {
  syncCustomer,
  checkCustomerExists,
  loginCustomer,
} from "../api/customerSync";

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdminLogin: (type: "admin" | "customer", name: string) => void;
  onLoginSuccess?: () => void;
  onNavigateToPricing?: () => void;
}

export function LoginModal({
  open,
  onOpenChange,
  onAdminLogin,
  onLoginSuccess,
  onNavigateToPricing,
}: LoginModalProps) {
  const [adminEmail, setAdminEmail]       = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [isSignUp, setIsSignUp]           = useState(false);
  const [name, setName]                   = useState("");
  const [loading, setLoading]             = useState(false);
  const [hasLoginError, setHasLoginError] = useState(false);
  const [errorMessage, setErrorMessage]   = useState("");
  const [showPassword, setShowPassword]   = useState(false);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        setAdminEmail("");
        setAdminPassword("");
        setName("");
        setHasLoginError(false);
        setErrorMessage("");
        setShowPassword(false);
      }, 200);
    }
  }, [open]);

  const checkActiveLicense = async (email: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `https://lisence-system.onrender.com/api/external/actve-license/${email}?productId=69589d3ba7306459dd47fd87`,
        { headers: { "x-api-key": "my-secret-key-123" } },
      );
      if (response.ok) {
        const data = await response.json();
        return data.activeLicense && data.activeLicense.status === "active";
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasLoginError(false);
    setErrorMessage("");

    if (!adminEmail || !adminPassword) {
      toast.error("Email and password are required");
      return;
    }

    try {
      setLoading(true);

      if (!isSignUp) {
        const exists = await checkCustomerExists(adminEmail);
        if (!exists) {
          toast.error("Account not found. Please create an account.");
          setIsSignUp(true);
          setHasLoginError(true);
          setErrorMessage("Account not found");
          setLoading(false);
          return;
        }

        try {
          const loginResponse = await loginCustomer({ email: adminEmail, password: adminPassword });
          if (!loginResponse.success) {
            setHasLoginError(true);
            setErrorMessage("Invalid credentials");
            toast.error("Invalid password. Please try again.");
            setLoading(false);
            return;
          }

          const hasActiveLicense = await checkActiveLicense(adminEmail);
          if (loginResponse.customer) {
            localStorage.setItem(
              "user",
              JSON.stringify({
                name: loginResponse.customer.name,
                email: loginResponse.customer.email,
                hasActiveLicense,
              }),
            );
            onAdminLogin("admin", loginResponse.customer.name);
            window.dispatchEvent(new Event("userLoginStatusChanged"));
            onOpenChange(false);
            onLoginSuccess?.();
            setAdminEmail("");
            setAdminPassword("");
            setName("");
            setIsSignUp(false);
            setShowPassword(false);
            toast.success(`Welcome back, ${loginResponse.customer.name}! 🎉`);
            if (!hasActiveLicense) {
              setTimeout(() => {
                toast.info("Upgrade your plan to unlock all features!", {
                  onClick: () => onNavigateToPricing?.(),
                  autoClose: 6000,
                });
              }, 500);
            } else {
              toast.success("Access your dashboard from the user menu in the top right!");
            }
          }
        } catch (loginError: any) {
          setHasLoginError(true);
          setErrorMessage("Invalid credentials");
          if (loginError.response?.status === 401) toast.error("Invalid password");
          else toast.error(loginError.message || "Login failed");
          setLoading(false);
          return;
        }
      }

      if (isSignUp) {
        if (!name) { toast.error("Name is required"); setLoading(false); return; }
        const exists = await checkCustomerExists(adminEmail);
        if (exists) {
          toast.error("Account already exists. Please sign in.");
          setIsSignUp(false);
          setLoading(false);
          return;
        }
        await syncCustomer({ name, email: adminEmail, source: "RecruitmentModule", password: adminPassword });
        toast.success("Account created! Please sign in to continue.");
        setIsSignUp(false);
        setName("");
        setAdminPassword("");
        setShowPassword(false);
        setHasLoginError(false);
        setErrorMessage("");
      }
    } catch (err: any) {
      setHasLoginError(true);
      if (err.response?.status === 401) {
        setErrorMessage("Invalid credentials");
        toast.error("Invalid password");
      } else {
        setErrorMessage("Something went wrong");
        toast.error(err.message || "Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleSignUpMode = () => {
    setIsSignUp(!isSignUp);
    setHasLoginError(false);
    setErrorMessage("");
    setAdminPassword("");
    setName("");
    setShowPassword(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 border-0 shadow-2xl overflow-hidden sm:max-w-sm rounded-2xl">
        <style>{`
          .rm-modal-header {
            background: linear-gradient(135deg, #00B4D8 0%, #0096B7 50%, #0D2244 100%);
            padding: 20px 22px 16px;
            position: relative;
          }
          .rm-modal-logo {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
          }
          .rm-modal-logo-icon {
            width: 28px; height: 28px;
            background: rgba(255,255,255,0.2);
            border-radius: 8px;
            display: flex; align-items: center; justify-content: center;
            font-size: 11px; font-weight: 800; color: white;
            border: 1px solid rgba(255,255,255,0.3);
          }
          .rm-modal-logo-text {
            font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.85);
            letter-spacing: 0.02em;
          }
          .rm-modal-title {
            font-size: 17px; font-weight: 800; color: white;
            margin: 0 0 3px; letter-spacing: -0.02em;
          }
          .rm-modal-sub {
            font-size: 11.5px; color: rgba(255,255,255,0.60); margin: 0;
          }
          .rm-modal-body {
            background: #F0F5FA;
            padding: 18px 16px 22px;
          }
          .rm-form-card {
            background: white;
            border-radius: 12px;
            border: 1px solid #E2EEF9;
            padding: 14px 16px;
            box-shadow: 0 2px 8px rgba(13,34,68,0.06);
          }
          .rm-card-hint { font-size: 11px; color: #94a3b8; margin: 0 0 12px; }
          .rm-card-hint.error { color: #ef4444; font-weight: 600; }
          .rm-field { margin-bottom: 10px; }
          .rm-label {
            display: block; font-size: 10px; font-weight: 800;
            color: #334155; text-transform: uppercase;
            letter-spacing: 0.08em; margin-bottom: 5px;
          }
          .rm-input-wrap { position: relative; }
          .rm-input-icon {
            position: absolute; left: 10px; top: 50%;
            transform: translateY(-50%); color: #94a3b8;
            width: 13px; height: 13px; pointer-events: none;
          }
          .rm-input {
            width: 100%; padding: 8px 11px 8px 30px;
            background: #F8FBFF; border: 1.5px solid #E2EEF9;
            border-radius: 9px; font-size: 13px; color: #0D2244;
            outline: none; transition: all 0.15s; box-sizing: border-box;
          }
          .rm-input::placeholder { color: #B0C4D8; }
          .rm-input:focus {
            border-color: #00B4D8; background: white;
            box-shadow: 0 0 0 3px rgba(0,180,216,0.10);
          }
          .rm-input.err { border-color: #ef4444; }
          .rm-eye-btn {
            position: absolute; right: 10px; top: 50%;
            transform: translateY(-50%); background: none; border: none;
            cursor: pointer; padding: 0; color: #94a3b8;
            display: flex; align-items: center;
          }
          .rm-eye-btn:hover { color: #0096B7; }
          .rm-submit {
            width: 100%; padding: 9px;
            background: linear-gradient(135deg, #00B4D8, #0096B7);
            color: white; border: none; border-radius: 9px;
            font-size: 13px; font-weight: 800; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            gap: 7px; transition: all 0.2s; margin-top: 12px;
            box-shadow: 0 4px 14px rgba(0,180,216,0.35);
            letter-spacing: 0.01em;
          }
          .rm-submit:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 6px 20px rgba(0,180,216,0.50);
          }
          .rm-submit:disabled { opacity: 0.6; cursor: not-allowed; }
          .rm-toggle { text-align: center; margin-top: 14px; margin-bottom: 4px; }
          .rm-toggle-btn {
            background: none; border: none; font-size: 12px;
            font-weight: 600; color: #0D2244; cursor: pointer; padding: 0;
          }
          .rm-toggle-btn:hover { color: #0096B7; text-decoration: underline; }
        `}</style>

        {/* Accessibility: hidden title + description for screen readers */}
        <VisuallyHidden.Root>
          <DialogTitle>{isSignUp ? "Create Your Account" : "Sign In"}</DialogTitle>
          <DialogDescription>Access your Recruitment Module dashboard</DialogDescription>
        </VisuallyHidden.Root>

        {/* ── Header ── */}
        <div className="rm-modal-header">
          <div className="rm-modal-logo">
            <div className="rm-modal-logo-icon">RM</div>
            <span className="rm-modal-logo-text">Recruitment Module</span>
          </div>
          <h2 className="rm-modal-title">
            {isSignUp ? "Create Your Account" : "Welcome Back"}
          </h2>
          <p className="rm-modal-sub">
            {isSignUp
              ? "Sign up to get started with Recruitment Module"
              : "Sign in to access your recruitment dashboard"}
          </p>
        </div>

        {/* ── Body ── */}
        <div className="rm-modal-body">
          <div className="rm-form-card">
            <p className={`rm-card-hint${hasLoginError ? " error" : ""}`}>
              {hasLoginError && errorMessage ? errorMessage : "Enter your credentials to continue"}
            </p>

            <form onSubmit={handleAdminLogin} autoComplete="off">
              <input type="text"    style={{ display: "none" }} autoComplete="username" />
              <input type="password" style={{ display: "none" }} autoComplete="current-password" />

              {/* Name — sign-up only */}
              {isSignUp && (
                <div className="rm-field">
                  <label className="rm-label">Full Name</label>
                  <div className="rm-input-wrap">
                    <User className="rm-input-icon" />
                    <input
                      type="text" placeholder="Your full name" value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="rm-input" autoComplete="off" required
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="rm-field">
                <label className="rm-label">Email Address</label>
                <div className="rm-input-wrap">
                  <Mail className="rm-input-icon" />
                  <input
                    type="text" placeholder="you@company.com" value={adminEmail}
                    autoComplete="off"
                    onChange={(e) => {
                      setAdminEmail(e.target.value);
                      setHasLoginError(false);
                      setErrorMessage("");
                    }}
                    className={`rm-input${hasLoginError ? " err" : ""}`}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="rm-field" style={{ marginBottom: 0 }}>
                <label className="rm-label">Password</label>
                <div className="rm-input-wrap">
                  <Lock className="rm-input-icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••" value={adminPassword}
                    autoComplete="new-password"
                    onChange={(e) => {
                      setAdminPassword(e.target.value);
                      setHasLoginError(false);
                      setErrorMessage("");
                    }}
                    className={`rm-input${hasLoginError ? " err" : ""}`}
                    style={{ paddingRight: "34px" }}
                    required
                  />
                  <button type="button" className="rm-eye-btn" onClick={() => setShowPassword((v) => !v)}>
                    {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="rm-submit" disabled={loading}>
                <ShieldCheck style={{ width: 15, height: 15 }} />
                {loading ? "Processing…" : isSignUp ? "Create Account" : "Sign In"}
              </button>
            </form>
          </div>

          <div className="rm-toggle">
            <button type="button" onClick={toggleSignUpMode} className="rm-toggle-btn">
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}