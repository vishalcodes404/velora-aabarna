"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallAppButton() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (installed) return null;

  const handleClick = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setPromptEvent(null);
    } else {
      setShowHelp((s) => !s);
    }
  };

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => void handleClick()}
        className="inline-flex items-center gap-2 border border-[#C5A15B]/60 bg-[#073D35] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#DCC082] transition hover:bg-[#C5A15B] hover:text-[#102A25]"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Download Mobile App</span>
      </button>
      {showHelp && (
        <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-[#EEE7D8]/70">
          On Android Chrome, tap the menu (<strong>⋮</strong>) → <strong>Install app</strong> /{" "}
          <strong>Add to Home screen</strong> to install the secure Velora Aabarna app with our logo icon.
        </p>
      )}
    </div>
  );
}
