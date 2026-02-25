import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { PlayCircle, Heart } from "lucide-react";
import { cn } from "../lib/utils";

interface PremiumCardProps {
  key?: React.Key;
  title: string;
  thumbnail?: string;
  link: string;
  badge?: string;
  subtitle?: string;
  isFavorite?: boolean;
  onFavoriteToggle?: (e: React.MouseEvent) => void;
  variant?: 'circle' | 'rectangle';
}

export function PremiumCard({ 
  title, 
  thumbnail, 
  link, 
  badge, 
  subtitle, 
  isFavorite, 
  onFavoriteToggle,
  variant = 'circle'
}: PremiumCardProps) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent("trigger-whatsapp-popup"));
  };

  const isCircle = variant === 'circle';

  return (
    <div className="relative group h-full">
      <Link to={link} className="block h-full" onClick={handleClick}>
        <motion.div
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className={cn(
            "relative overflow-hidden bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] transition-all duration-500 h-full flex flex-col",
            isCircle ? "rounded-[2rem] items-center text-center p-5" : "rounded-3xl items-start text-left"
          )}
        >
          {thumbnail && (
            <div className={cn("relative", isCircle ? "mb-5" : "w-full aspect-video mb-4")}>
              {isCircle ? (
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-indigo-500/20 group-hover:border-indigo-500/50 transition-all duration-500 p-1 bg-black/40 shadow-xl">
                  <img
                    src={thumbnail}
                    alt={title}
                    className="w-full h-full object-cover rounded-full transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <img
                  src={thumbnail}
                  alt={title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              )}
              
              <div className={cn(
                "absolute rounded-full bg-indigo-600 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300 border border-white/10",
                isCircle ? "-bottom-1 -right-1 w-7 h-7" : "bottom-3 right-3 w-10 h-10"
              )}>
                <PlayCircle className={cn("text-white fill-white/20", isCircle ? "w-4 h-4" : "w-6 h-6")} />
              </div>
            </div>
          )}
          
          <div className={cn("flex-1 flex flex-col", isCircle ? "items-center" : "items-start px-4 pb-4 md:px-5 md:pb-5")}>
            {badge && (
              <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[8px] md:text-[9px] font-black uppercase tracking-[0.15em] mb-2 md:mb-3 border border-indigo-500/20">
                {badge}
              </span>
            )}
            <h3 className={cn(
              "font-bold text-white/90 group-hover:text-white transition-colors line-clamp-2 leading-tight",
              isCircle ? "text-sm md:text-base px-2" : "text-base md:text-lg"
            )}>
              {title}
            </h3>
            {subtitle && (
              <p className={cn(
                "mt-1.5 md:mt-2 text-white/40 line-clamp-2 font-medium leading-relaxed",
                isCircle ? "text-[10px] md:text-xs px-4" : "text-xs md:text-sm"
              )}>
                {subtitle}
              </p>
            )}
          </div>

          {/* Subtle background glow */}
          <div className="absolute -bottom-8 -right-8 w-20 h-20 bg-indigo-500/5 blur-2xl rounded-full group-hover:bg-indigo-500/10 transition-colors duration-500" />
        </motion.div>
      </Link>

      {/* Favorite Button */}
      {onFavoriteToggle && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onFavoriteToggle(e);
          }}
          className={cn(
            "absolute p-2 rounded-full backdrop-blur-md border transition-all z-10",
            isCircle ? "top-4 right-4" : "top-3 left-3",
            isFavorite 
              ? 'bg-red-500/20 border-red-500/30 text-red-500' 
              : 'bg-black/40 border-white/10 text-white/30 hover:text-white/60 hover:bg-white/10'
          )}
        >
          <Heart className={cn("w-4 h-4", isFavorite ? 'fill-current' : '')} />
        </button>
      )}
    </div>
  );
}
