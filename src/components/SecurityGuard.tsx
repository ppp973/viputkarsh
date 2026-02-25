import React, { useEffect, useState } from "react";
import { ShieldAlert, Lock } from "lucide-react";

export function SecurityGuard({ children }: { children: React.ReactNode }) {
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const blockUser = () => {
      setIsBlocked(true);
      // Attempt to close the window by redirecting to about:blank
      window.location.href = "about:blank";
    };

    // 1. Disable Right Click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // 2. Disable Keyboard Shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12
      if (e.key === "F12") {
        e.preventDefault();
        blockUser();
      }
      // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
      if (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) {
        e.preventDefault();
        blockUser();
      }
      // Ctrl+U (View Source)
      if (e.ctrlKey && e.key === "u") {
        e.preventDefault();
        blockUser();
      }
      // Ctrl+S (Save Page)
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        blockUser();
      }
    };

    // 3. DevTools Detection (Debugger trick)
    const detectDevTools = () => {
      const startTime = performance.now();
      debugger;
      const endTime = performance.now();
      if (endTime - startTime > 100) {
        blockUser();
      }
    };

    // 4. Window Resize Detection (Common way to open devtools)
    let threshold = 160;
    const checkResize = () => {
      if (
        window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold
      ) {
        blockUser();
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", checkResize);
    
    const interval = setInterval(detectDevTools, 1000);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", checkResize);
      clearInterval(interval);
    };
  }, []);

  if (isBlocked) {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#050505] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 mb-8 animate-pulse">
          <ShieldAlert className="w-12 h-12 text-red-500" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-white mb-4">Access Denied</h1>
        <div className="max-w-md space-y-4">
          <p className="text-white/60 text-lg leading-relaxed">
            Your access has been restricted due to a security violation (attempting to access developer tools).
          </p>
          <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-3 justify-center">
            <Lock className="w-5 h-5 text-red-400" />
            <span className="text-sm font-bold text-red-400 uppercase tracking-widest">Access Restricted</span>
          </div>
          <p className="text-white/20 text-xs mt-8">
            This action has been logged for security purposes.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
