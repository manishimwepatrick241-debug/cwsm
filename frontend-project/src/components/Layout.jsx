import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/cars", label: "Car Management" },
  { to: "/packages", label: "Package Management" },
  { to: "/service-packages", label: "Service Package" },
  { to: "/payments", label: "Payment" },
  { to: "/reports", label: "Reports" },
];

function Layout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-blue-700 text-white shadow">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-bold">CWSMS</h1>
          <div className="flex flex-col gap-2 sm:items-end">
            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `rounded px-3 py-1.5 text-sm ${
                      isActive ? "bg-white text-blue-700" : "bg-blue-600 text-white hover:bg-blue-500"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-3 text-sm">
              <span> {user?.fullName || user?.username}</span>
              <button
                type="button"
                onClick={logout}
                className="rounded bg-white px-3 py-1 text-blue-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}

export default Layout;
