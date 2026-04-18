import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const BottomNav = () => {
  const { profile } = useAuth();
  const { pathname } = useLocation();

  const isAdmin = profile?.role === "admin";

  const navItems = [
    { path: "/dashboard", icon: "fa-solid fa-house", label: "Home" },
    { path: "/search", icon: "fa-solid fa-magnifying-glass", label: "Search" },
    { path: "/ai-planner", icon: "fa-solid fa-wand-magic-sparkles", label: "AI Chat" },
    { path: "/saved", icon: "fa-solid fa-bookmark", label: "Saved" },
    ...(isAdmin ? [{ path: "/admin", icon: "fa-solid fa-shield-halved", label: "Admin" }] : []),
  ];

  const isActive = (path) => {
    if (path === "/search") return pathname.startsWith("/search");
    if (path === "/ai-planner") return pathname === "/ai-planner";
    return pathname === path;
  };

  return (
    <nav
      className="hidden max-lg:flex fixed bottom-0 left-0 right-0 z-50 bg-[#16161d]/95 backdrop-blur-md border-t border-white/5 px-2"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 12px)" }}
    >
      <div
        className={`flex items-center justify-around max-w-lg mx-auto w-full ${
          navItems.length === 5 ? "gap-0" : "gap-2"
        }`}
      >
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center gap-1 py-3 px-3 min-w-[56px] transition-all duration-200"
            >
              {() => (
                <>
                  <i
                    className={`${item.icon} text-xl transition-all duration-200 ${
                      active ? "text-[#00f2ff]" : "text-slate-600"
                    }`}
                  />
                  {active ? (
                    <span className="w-1 h-1 rounded-full bg-[#00f2ff]" />
                  ) : (
                    <span className="w-1 h-1 rounded-full opacity-0" />
                  )}
                  <span
                    className={`text-[10px] font-medium ${
                      active ? "text-[#00f2ff]" : "text-slate-600"
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
