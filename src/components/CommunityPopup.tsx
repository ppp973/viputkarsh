import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, MessageCircle, Send, Users } from "lucide-react";

interface CommunityPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommunityPopup({ isOpen, onClose }: CommunityPopupProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-[#0a0a0a] border border-white/10 rounded-[2rem] p-6 md:p-8 max-w-[340px] md:max-w-md w-full shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 md:p-6">
              <button
                onClick={onClose}
                className="p-1.5 md:p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center space-y-6 md:space-y-8">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 shadow-2xl shadow-indigo-500/20">
                <Users className="w-8 h-8 md:w-10 md:h-10 text-indigo-400" />
              </div>

              <div className="space-y-2 md:space-y-3">
                <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">Join Community</h2>
                <p className="text-white/50 text-xs md:text-sm leading-relaxed max-w-[240px] md:max-w-[280px] mx-auto">
                  Get instant updates and exclusive study materials from our experts.
                </p>
              </div>

              <div className="w-full space-y-2 md:space-y-3">
                <a
                  href="https://whatsapp.com/channel/0029VbAvDSX0QeahEg4kkE3U"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 md:py-4 bg-emerald-600 hover:bg-emerald-500 text-white text-sm md:text-base font-bold rounded-xl md:rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 md:gap-3 group active:scale-95"
                >
                  <MessageCircle className="w-4 h-4 md:w-5 md:h-5 group-hover:scale-110 transition-transform" />
                  <span>WhatsApp Channel</span>
                </a>

                <a
                  href="https://t.me/+06Ittb_IqS1kMmY1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 md:py-4 bg-blue-600 hover:bg-blue-500 text-white text-sm md:text-base font-bold rounded-xl md:rounded-2xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 md:gap-3 group active:scale-95"
                >
                  <Send className="w-4 h-4 md:w-5 md:h-5 group-hover:scale-110 transition-transform" />
                  <span>Telegram Channel</span>
                </a>
              </div>

              <button
                onClick={onClose}
                className="text-white/20 hover:text-white/40 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors"
              >
                Close and continue
              </button>
            </div>

            {/* Decorative background glows */}
            <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
