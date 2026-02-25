import { Link, useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, GraduationCap, MoreVertical, X, MessageCircle, Send, Phone, FormInput } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const isHome = location.pathname === "/";

  const menuItems = [
    { icon: MessageCircle, label: "Join WhatsApp Channel", link: "https://whatsapp.com/channel/0029VbAvDSX0QeahEg4kkE3U", color: "text-emerald-500" },
    { icon: Send, label: "Join Telegram Channel", link: "https://t.me/+0BbP6N3_Q-45MmQ1", color: "text-blue-500" },
    { icon: Phone, label: "Contact VIP Study", link: "https://t.me/+0BbP6N3_Q-45MmQ1", color: "text-indigo-500" },
    { icon: FormInput, label: "Batch Request", link: "https://t.me/+0BbP6N3_Q-45MmQ1", color: "text-orange-500" },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-black/40 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 md:h-16">
            <div className="flex items-center gap-2 md:gap-4">
              {!isHome && (
                <button
                  onClick={() => navigate(-1)}
                  className="p-1.5 md:p-2 rounded-full hover:bg-white/10 transition-colors text-white/80 hover:text-white"
                >
                  <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                </button>
              )}
              <Link to="/" className="flex items-center gap-1.5 md:gap-2 text-white hover:text-white/80 transition-colors">
                <GraduationCap className="w-5 h-5 md:w-6 md:h-6 text-indigo-400" />
                <span className="font-black text-base md:text-lg tracking-tight">VIP Study</span>
              </Link>
            </div>
            <div className="flex items-center gap-1.5 md:gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 md:p-2 rounded-full hover:bg-white/10 transition-colors text-white/80 hover:text-white"
              >
                <MoreVertical className="w-4 h-4 md:w-5 md:h-5" />
              </button>
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 overflow-hidden">
                <img 
                  src="https://cdn.phototourl.com/uploads/2026-02-20-5acbea92-51a6-46dd-9d37-eda7dae70e25.png" 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-[#0a0a0a] border-l border-white/10 z-[70] flex flex-col shadow-2xl"
            >
              <div className="p-6 flex items-center justify-between border-b border-white/5">
                <h2 className="text-lg font-bold">Menu</h2>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 rounded-full hover:bg-white/5 text-white/50 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 flex flex-col items-center border-b border-white/5 bg-gradient-to-b from-indigo-500/5 to-transparent">
                <div className="w-24 h-24 rounded-full p-1 border-2 border-indigo-500/30 mb-4 shadow-2xl shadow-indigo-500/10">
                  <img
                    src="https://cdn.phototourl.com/uploads/2026-02-20-5acbea92-51a6-46dd-9d37-eda7dae70e25.png"
                    alt="VIP Study Logo"
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h3 className="text-xl font-black tracking-tight text-white">VIP Study</h3>
                <p className="text-white/40 text-xs uppercase tracking-widest mt-1">Premium Education</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {menuItems.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all group active:scale-[0.98]"
                  >
                    <div className={`p-2.5 rounded-xl bg-white/5 group-hover:bg-white/10 transition-colors ${item.color}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-white/80 group-hover:text-white transition-colors">
                      {item.label}
                    </span>
                  </a>
                ))}
              </div>

              <div className="p-6 border-t border-white/5 text-center">
                <p className="text-[10px] text-white/20 uppercase tracking-[0.2em]">© 2026 VIP Study</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
