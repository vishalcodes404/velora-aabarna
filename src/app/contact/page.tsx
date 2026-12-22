"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/InstagramIcon";
import { useStore } from "@/context/StoreContext";

const INSTAGRAM_URL = "https://www.instagram.com/velora.aabarnaofficial/";

export default function ContactPage() {
  const { submitContactForm } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    submitContactForm({ name: name.trim(), email: email.trim(), phone: phone.trim(), message: message.trim() });
    setSubmitted(true);
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
  };

  return (
    <div className="min-h-[78vh] bg-[#F8F5EE]">
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-16 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">Get In Touch</p>
        <h1 className="mt-2 font-serif text-4xl font-light sm:text-5xl">Contact Us</h1>
        <p className="mx-auto mt-3 max-w-xl px-4 text-sm text-[#EEE7D8]/80">
          We would love to assist you with styling guidance, bridal curation, and order enquiries.
        </p>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 lg:grid-cols-5 lg:px-8">
        {/* Info Column */}
        <div className="space-y-6 lg:col-span-2">
          <h2 className="font-serif text-3xl text-[#073D35]">Client Concierge</h2>
          <p className="text-sm leading-relaxed text-[#81786B]">
            Reach out via our official Instagram profile or connect with our concierge team below.
          </p>

          <div className="space-y-4 pt-2 text-sm">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 border border-[#DFD6C5] bg-white/60 p-4 transition hover:border-[#073D35]"
            >
              <InstagramIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#073D35]" />
              <div>
                <p className="font-medium text-[#24231F]">Official Instagram</p>
                <p className="text-xs text-[#9E7E3E]">@velora.aabarnaofficial</p>
              </div>
            </a>

            <a
              href="https://wa.me/918807222385"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 border border-[#DFD6C5] bg-white/60 p-4 transition hover:border-[#073D35]"
            >
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#073D35]" />
              <div>
                <p className="font-medium text-[#24231F]">WhatsApp Concierge</p>
                <p className="text-xs text-[#9E7E3E]">+91 88072 22385</p>
              </div>
            </a>

            <a
              href="mailto:veloraaabarna@gmail.com"
              className="flex items-start gap-3.5 border border-[#DFD6C5] bg-white/60 p-4 transition hover:border-[#073D35]"
            >
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#073D35]" />
              <div>
                <p className="font-medium text-[#24231F]">Client Support</p>
                <p className="text-xs text-[#81786B]">veloraaabarna@gmail.com</p>
              </div>
            </a>

            <div className="flex items-start gap-3.5 border border-[#DFD6C5] bg-white/60 p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#073D35]" />
              <div>
                <p className="font-medium text-[#24231F]">Velora Aabarna Studio</p>
                <p className="text-xs leading-relaxed text-[#81786B]">
                  7/156-9, Sivasakthi Amman Nagar,
                  <br />
                  Keeranatham, Coimbatore - 641035
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="border border-[#DFD6C5] bg-white/70 p-8 sm:p-10 lg:col-span-3">
          {submitted ? (
            <div className="flex flex-col items-center py-12 text-center">
              <CheckCircle2 className="h-12 w-12 text-[#073D35]" strokeWidth={1.5} />
              <h3 className="mt-4 font-serif text-3xl text-[#073D35]">Enquiry Received</h3>
              <p className="mt-2 max-w-sm text-sm text-[#81786B]">
                Thank you for reaching out to Velora Aabarna. Our concierge team will respond shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 bg-[#073D35] px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#F8F5EE]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-serif text-2xl text-[#073D35]">Send an Enquiry</h2>
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                  Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                    Email *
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
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                  Message *
                </label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                />
              </div>
              {error && <p className="text-xs text-red-700">{error}</p>}
              <button
                type="submit"
                className="w-full bg-[#073D35] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] transition hover:bg-[#102A25]"
              >
                Submit Enquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
