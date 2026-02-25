import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

export function Breadcrumb() {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  if (pathnames.length === 0) return null;

  return (
    <nav className="flex items-center space-x-2 text-sm text-white/60 mb-8 overflow-x-auto pb-2 scrollbar-hide">
      <Link to="/" className="hover:text-white transition-colors flex items-center gap-1">
        <Home className="w-4 h-4" />
        <span>Home</span>
      </Link>
      {pathnames.map((value, index) => {
        const last = index === pathnames.length - 1;
        const to = `/${pathnames.slice(0, index + 1).join("/")}`;
        
        // Format the value to be more readable (e.g., capitalize, replace hyphens)
        const formattedValue = value.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());

        // We might want to skip IDs in breadcrumbs if they are just numbers
        if (!isNaN(Number(value))) return null;

        return (
          <div key={to} className="flex items-center space-x-2 whitespace-nowrap">
            <ChevronRight className="w-4 h-4 text-white/40" />
            {last ? (
              <span className="text-white font-medium">{formattedValue}</span>
            ) : (
              <Link to={to} className="hover:text-white transition-colors">
                {formattedValue}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
