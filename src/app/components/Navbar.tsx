import { Button } from "./ui/button";
import logoImage from "./assets/Logo_1.png";

const INTER_FONT_STYLE = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap'); * { font-family: 'Inter', sans-serif !important; }`;
import { Menu, X, Phone, LogOut, ChevronDown, LayoutDashboard, Crown, BookOpen } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// ── helpers ───────────────────────────────────────────────────────────────────
function getStoredUser(): { name: string; email: string; hasActiveLicense: boolean } | null {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

// ── Phone Modal ───────────────────────────────────────────────────────────────
function PhoneModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: "rgba(13,34,68,0.50)", backdropFilter: "blur(6px)" }}
      onClick={onClose}>
      <div className="relative bg-white rounded-3xl w-full max-w-sm mx-4 overflow-hidden"
        style={{ boxShadow: "0 32px 80px rgba(0,150,183,0.22), 0 0 0 1px rgba(0,180,216,0.12)" }}
        onClick={(e) => e.stopPropagation()}>
        <div className="h-1 w-full" style={{ background: "linear-gradient(90deg,#00B4D8,#0096B7,#0D2244)" }} />
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: "rgba(0,180,216,0.09)", color: "#0096B7" }}>
          <X className="w-4 h-4" />
        </button>
        <div className="px-8 pt-10 pb-8 text-center">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: "linear-gradient(135deg,#E0F7FA,#B2EBF2)" }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)", boxShadow: "0 8px 24px rgba(0,180,216,0.35)" }}>
              <Phone className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#00B4D8" }}>Contact Support</p>
          <h2 className="text-2xl font-extrabold mb-2" style={{ color: "#0D2244" }}>Call us for any queries</h2>
          <p className="text-sm mb-8" style={{ color: "#94A3B8" }}>Our support team is ready to help you.</p>
          <a href="tel:+919892440788" className="block w-full rounded-2xl px-6 py-5 text-center transition-all duration-200"
            style={{ border: "1.5px solid #E2EEF9", background: "#F8FBFF" }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "#94A3B8" }}>Phone Number</p>
            <p className="text-2xl font-extrabold" style={{ color: "#0D2244" }}>+91 98924 40788</p>
          </a>
          <p className="text-xs mt-5" style={{ color: "#CBD5E1" }}>Available 24/7 · We typically respond within minutes</p>
        </div>
      </div>
    </div>
  );
}

// ── User Dropdown ─────────────────────────────────────────────────────────────
function UserDropdown({
  user,
  onLogout,
  onTutorial,
}: {
  user: { name: string; email: string; hasActiveLicense: boolean };
  onLogout: () => void;
  onTutorial: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      {/* Avatar trigger button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-150 focus:outline-none"
        style={{ background: "rgba(0,180,216,0.08)", border: "1.5px solid rgba(0,180,216,0.20)" }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,180,216,0.15)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,180,216,0.08)"; }}
      >
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
          style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}>
          {getInitials(user.name)}
        </div>
        <span className="text-sm font-semibold max-w-[100px] truncate hidden sm:block" style={{ color: "#0D2244" }}>
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200"
          style={{ color: "#0096B7", transform: open ? "rotate(180deg)" : "rotate(0deg)" }} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl overflow-hidden z-50"
          style={{ background: "#fff", border: "1.5px solid #E2EEF9", boxShadow: "0 16px 48px rgba(13,34,68,0.14), 0 4px 16px rgba(0,180,216,0.08)" }}>

          {/* Header */}
          <div className="px-4 py-4" style={{ background: "linear-gradient(135deg,#F0F7FF,#EBF5FF)", borderBottom: "1px solid #E2EEF9" }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)", boxShadow: "0 4px 12px rgba(0,180,216,0.30)" }}>
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: "#0D2244" }}>{user.name}</p>
                <p className="text-xs truncate" style={{ color: "#94A3B8" }}>{user.email}</p>
              </div>
            </div>
            <div className="mt-3">
              {user.hasActiveLicense ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ background: "rgba(5,150,105,0.10)", color: "#059669", border: "1px solid rgba(5,150,105,0.20)" }}>
                  <Crown className="w-3 h-3" /> Active License
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ background: "rgba(0,180,216,0.08)", color: "#0096B7", border: "1px solid rgba(0,180,216,0.20)" }}>
                  Free Plan
                </span>
              )}
            </div>
          </div>

          {/* Menu items — only show if active license */}
          {user.hasActiveLicense && (
            <div className="p-2">
              <a
                href="https://hrms-1-633l.onrender.com"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 w-full text-left"
                style={{ color: "#0096B7" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = "rgba(0,180,216,0.08)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = "transparent"; }}
              >
                <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
                Dashboard
              </a>
              <button
                onClick={() => { setOpen(false); onTutorial(); }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 w-full text-left"
                style={{ color: "#0096B7" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,180,216,0.08)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
              >
                <BookOpen className="w-4 h-4 flex-shrink-0" />
                Watch Tutorials
              </button>
            </div>
          )}

          {/* Logout */}
          <div className="p-2 border-t" style={{ borderColor: "#E2EEF9" }}>
            <button onClick={() => { setOpen(false); onLogout(); }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 w-full text-left"
              style={{ color: "#EF4444" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.07)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
              <LogOut className="w-4 h-4 flex-shrink-0" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Navbar ────────────────────────────────────────────────────────────────────
export function Navbar({
  onLoginClick,
}: {
  onLoginClick?: () => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; hasActiveLicense: boolean } | null>(null);
  const navigate = useNavigate();

  // Sync user state from localStorage + listen for login/logout events
  useEffect(() => {
    setUser(getStoredUser());
    const handler = () => setUser(getStoredUser());
    window.addEventListener("userLoginStatusChanged", handler);
    return () => window.removeEventListener("userLoginStatusChanged", handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    window.dispatchEvent(new Event("userLoginStatusChanged"));
  };

  const navLinks = [
    { id: "home",     label: "Home" },
    { id: "features", label: "Features" },
    { id: "how",      label: "How it Works" },
    { id: "why",      label: "Why Us" },
    { id: "pricing",  label: "Pricing" },
    { id: "faq",      label: "FAQ" },
  ];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    setTimeout(() => {
      if (id === "home") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      const element = document.getElementById(id);
      if (element) {
        const navbar = document.querySelector("nav");
        const navbarHeight = navbar ? navbar.getBoundingClientRect().height : 64;
        window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - navbarHeight - 8, behavior: "smooth" });
      }
    }, 10);
  };

  return (
    <>
      <style>{INTER_FONT_STYLE}</style>
      <PhoneModal open={phoneModalOpen} onClose={() => setPhoneModalOpen(false)} />

      <nav className="sticky top-0 z-50 backdrop-blur-lg"
        style={{ background: "rgba(255,255,255,0.92)", borderBottom: "1px solid #E2EEF9", boxShadow: "0 1px 12px rgba(13,34,68,0.06)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">

            {/* Logo */}
            <button onClick={() => scrollToSection("home")} className="flex items-center focus:outline-none">
              <img src={logoImage} alt="Logo" className="h-16 w-auto rounded-xl" />
            </button>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <button key={link.id} onClick={() => scrollToSection(link.id)}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150"
                  style={{ color: "#475569" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#0096B7"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,180,216,0.07)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#475569"; (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
                  {link.label}
                </button>
              ))}
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Phone */}
              <button onClick={() => setPhoneModalOpen(true)} className="text-right focus:outline-none">
                <span className="flex items-center gap-1.5 text-sm font-bold leading-tight transition-colors duration-150"
                  style={{ color: "#0D2244" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLSpanElement).style.color = "#0096B7"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLSpanElement).style.color = "#0D2244"; }}>
                  <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                  +91 9892440788
                </span>
                <span className="text-xs pl-5 flex items-center" style={{ color: "#94A3B8" }}>We work 24/7</span>
              </button>

              {/* Logged-in: avatar dropdown | Logged-out: Login button */}
              {user ? (
                <>
                  <UserDropdown user={user} onLogout={handleLogout} onTutorial={() => navigate("/tutorial")} />
                </>
              ) : (
                <>
                  <Button variant="ghost" className="font-medium" style={{ color: "#0D2244" }}
                    onClick={onLoginClick}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#0096B7"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#0D2244"; }}>
                    Login
                  </Button>
                </>
              )}
            </div>

            {/* Mobile toggle */}
            <button className="md:hidden p-2 rounded-lg transition-colors" style={{ color: "#0D2244" }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu"
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,180,216,0.07)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <>
            <div className="fixed inset-0 z-40 md:hidden"
              style={{ top: "64px", background: "rgba(13,34,68,0.25)", backdropFilter: "blur(2px)" }}
              onClick={() => setMobileMenuOpen(false)} />
            <div className="relative z-50 md:hidden bg-white"
              style={{ borderTop: "1px solid #E2EEF9", borderBottom: "1px solid #E2EEF9", boxShadow: "0 12px 40px rgba(13,34,68,0.12)", maxHeight: "calc(100vh - 64px)", overflowY: "auto" }}>
              <div className="px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <button key={link.id} onClick={() => scrollToSection(link.id)}
                    className="block w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 active:scale-95"
                    style={{ color: "#475569" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#0096B7"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,180,216,0.07)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#475569"; (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
                    {link.label}
                  </button>
                ))}

                <div className="pt-4 space-y-3 border-t" style={{ borderColor: "#E2EEF9" }}>
                  {/* Phone */}
                  <div className="flex items-center justify-center gap-1.5 py-2">
                    <button onClick={() => { setMobileMenuOpen(false); setPhoneModalOpen(true); }}
                      className="flex items-center gap-1.5 text-sm font-bold focus:outline-none" style={{ color: "#0D2244" }}>
                      <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                      +91 9892440788
                    </button>
                    <span className="text-xs" style={{ color: "#94A3B8" }}>· We work 24/7</span>
                  </div>

                  {user ? (
                    <>
                      {/* Mobile user strip */}
                      <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                        style={{ background: "rgba(0,180,216,0.06)", border: "1px solid rgba(0,180,216,0.15)" }}>
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ background: "linear-gradient(135deg,#00B4D8,#0096B7)" }}>
                          {getInitials(user.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate" style={{ color: "#0D2244" }}>{user.name}</p>
                          <p className="text-xs truncate" style={{ color: "#94A3B8" }}>{user.email}</p>
                        </div>
                      </div>

                      {/* Dashboard & Tutorials — only if active license */}
                      {user.hasActiveLicense && (
                        <>
                          <a href="https://hrms-1-633l.onrender.com/" target="_blank" rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-medium"
                            style={{ background: "#F0F7FF", color: "#0096B7", border: "1px solid #E2EEF9" }}
                            onClick={() => setMobileMenuOpen(false)}>
                            <LayoutDashboard className="w-4 h-4" />
                            Go to Dashboard
                          </a>
                          <button
                            className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-medium"
                            style={{ background: "#F0F7FF", color: "#0096B7", border: "1px solid #E2EEF9" }}
                            onClick={() => { setMobileMenuOpen(false); navigate("/tutorial"); }}>
                            <BookOpen className="w-4 h-4" />
                            Watch Tutorials
                          </button>
                        </>
                      )}

                      <Button variant="outline" className="w-full rounded-full font-medium"
                        style={{ borderColor: "#FCA5A5", color: "#EF4444" }}
                        onClick={() => { setMobileMenuOpen(false); handleLogout(); }}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" className="w-full rounded-full font-medium"
                        style={{ borderColor: "#E2EEF9", color: "#0D2244" }}
                        onClick={() => { setMobileMenuOpen(false); onLoginClick?.(); }}>
                        Login
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </nav>
    </>
  );
}