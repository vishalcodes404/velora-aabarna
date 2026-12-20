"use client";

import { useState } from "react";
import { LogOut, MapPin, Trash2, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatDate } from "@/lib/format";

export default function AccountPage() {
  const {
    currentCustomer,
    loginCustomer,
    loginWithGoogle,
    registerCustomer,
    logoutCustomer,
    addCustomerAddress,
    removeCustomerAddress,
  } = useStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [tab, setTab] = useState<"profile" | "addresses">("profile");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [authError, setAuthError] = useState("");

  // Google Sign-In modal state
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleName, setGoogleName] = useState("Ananya Krishnan");
  const [googleEmail, setGoogleEmail] = useState("ananya.krishnan@gmail.com");

  // Address form
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPin, setAddrPin] = useState("");

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (mode === "login") {
      const res = loginCustomer(email, password);
      if (!res.ok) setAuthError("Invalid email or password. Please try again.");
    } else {
      if (!fullName.trim() || !phone.trim() || !email.trim() || password.length < 4) {
        setAuthError("Please fill all fields (password min 4 characters).");
        return;
      }
      const res = registerCustomer({ fullName, email, phone, password });
      if (!res.ok) setAuthError(res.error || "Registration failed.");
    }
  };

  const handleGoogleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleEmail.trim()) return;
    loginWithGoogle(googleEmail, googleName);
    setGoogleModalOpen(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCustomer || !addrLine1 || !addrCity || !addrState || !addrPin) return;
    addCustomerAddress({
      label: addrLabel || "Home",
      fullName: currentCustomer.fullName,
      phone: currentCustomer.phone,
      addressLine1: addrLine1,
      street: addrStreet,
      city: addrCity,
      state: addrState,
      pinCode: addrPin,
    });
    setAddrLine1("");
    setAddrStreet("");
    setAddrCity("");
    setAddrState("");
    setAddrPin("");
  };

  if (!currentCustomer) {
    return (
      <div className="min-h-[78vh] bg-[#F8F5EE] px-4 py-16">
        <div className="mx-auto max-w-md border border-[#DFD6C5] bg-white/75 p-8 sm:p-10">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
              Velora Aabarna
            </p>
            <h1 className="mt-2 font-serif text-3xl text-[#073D35]">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="mt-2 text-xs text-[#81786B]">
              Sign in to manage your profile and saved delivery addresses.
            </p>
          </div>

          {/* Google Login Button */}
          <button
            type="button"
            onClick={() => setGoogleModalOpen(true)}
            className="mt-6 flex w-full items-center justify-center gap-3 border border-[#DFD6C5] bg-white py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#24231F] shadow-sm transition hover:border-[#073D35] hover:bg-[#F8F5EE]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <span className="h-[1px] flex-1 bg-[#DFD6C5]" />
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#81786B]">or</span>
            <span className="h-[1px] flex-1 bg-[#DFD6C5]" />
          </div>

          <div className="grid grid-cols-2 border border-[#DFD6C5]">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setAuthError("");
              }}
              className={`py-2.5 text-xs uppercase tracking-[0.16em] ${
                mode === "login" ? "bg-[#073D35] text-[#F8F5EE]" : "text-[#81786B]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setAuthError("");
              }}
              className={`py-2.5 text-xs uppercase tracking-[0.16em] ${
                mode === "register" ? "bg-[#073D35] text-[#F8F5EE]" : "text-[#81786B]"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
              />
            </div>

            {authError && <p className="text-xs text-red-700">{authError}</p>}

            <button
              type="submit"
              className="w-full bg-[#073D35] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] hover:bg-[#102A25]"
            >
              {mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </div>

        {/* Google Account Picker Modal */}
        {googleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
            <form
              onSubmit={handleGoogleContinue}
              className="w-full max-w-sm border border-[#DFD6C5] bg-white p-6 shadow-2xl"
            >
              <h2 className="font-serif text-2xl text-[#073D35]">Sign in with Google</h2>
              <p className="mt-1 text-xs text-[#81786B]">
                Choose your Google profile to continue to Velora Aabarna.
              </p>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#81786B]">
                    Name
                  </label>
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    required
                    className="w-full border border-[#DFD6C5] px-3 py-2 text-sm focus:border-[#073D35] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#81786B]">
                    Google Email
                  </label>
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    required
                    className="w-full border border-[#DFD6C5] px-3 py-2 text-sm focus:border-[#073D35] focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGoogleModalOpen(false)}
                  className="border border-[#DFD6C5] px-4 py-2 text-xs uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#073D35] px-5 py-2 text-xs uppercase tracking-[0.14em] text-[#F8F5EE]"
                >
                  Continue
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-[78vh] bg-[#F8F5EE]">
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-12 text-[#F8F5EE]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#DCC082]">
              Customer Account
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl">{currentCustomer.fullName}</h1>
          </div>
          <button
            type="button"
            onClick={logoutCustomer}
            className="inline-flex items-center gap-2 border border-[#C5A15B]/50 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#DCC082] hover:bg-[#C5A15B] hover:text-[#102A25]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
        <aside className="space-y-1.5">
          {[
            { id: "profile" as const, label: "Profile Details", icon: User },
            { id: "addresses" as const, label: "Saved Addresses", icon: MapPin },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs uppercase tracking-[0.16em] transition ${
                tab === id
                  ? "bg-[#073D35] text-[#F8F5EE]"
                  : "text-[#24231F] hover:bg-[#EEE7D8]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </aside>

        <div className="lg:col-span-3">
          {tab === "profile" && (
            <div className="border border-[#DFD6C5] bg-white/65 p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#073D35]">Profile Details</h2>
              <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="bg-[#EEE7D8]/50 p-4">
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">Name</dt>
                  <dd className="mt-1 font-medium text-[#24231F]">{currentCustomer.fullName}</dd>
                </div>
                <div className="bg-[#EEE7D8]/50 p-4">
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">Email</dt>
                  <dd className="mt-1 font-medium text-[#24231F]">{currentCustomer.email}</dd>
                </div>
                <div className="bg-[#EEE7D8]/50 p-4">
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">Phone</dt>
                  <dd className="mt-1 font-medium text-[#24231F]">{currentCustomer.phone}</dd>
                </div>
                <div className="bg-[#EEE7D8]/50 p-4">
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">Member Since</dt>
                  <dd className="mt-1 font-medium text-[#24231F]">
                    {formatDate(currentCustomer.joinedAt)}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {tab === "addresses" && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl text-[#073D35]">Saved Addresses</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {currentCustomer.addresses.map((addr) => (
                  <div key={addr.id} className="border border-[#DFD6C5] bg-white/65 p-5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#9E7E3E]">
                        {addr.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCustomerAddress(addr.id)}
                        className="text-[#81786B] hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 font-medium text-[#24231F]">{addr.addressLine1}</p>
                    <p className="text-[#81786B]">{addr.street}</p>
                    <p className="text-[#81786B]">
                      {addr.city}, {addr.state} — {addr.pinCode}
                    </p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="border border-[#DFD6C5] bg-white/65 p-6">
                <h3 className="mb-4 font-serif text-xl text-[#073D35]">Add New Address</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    placeholder="Label (Home / Office)"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="House / Flat *"
                    value={addrLine1}
                    onChange={(e) => setAddrLine1(e.target.value)}
                    required
                    className="border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Street"
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    className="border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm sm:col-span-2"
                  />
                  <input
                    placeholder="City *"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    required
                    className="border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="State *"
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    required
                    className="border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="PIN Code *"
                    maxLength={6}
                    value={addrPin}
                    onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ""))}
                    required
                    className="border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-4 bg-[#073D35] px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-[#F8F5EE]"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
