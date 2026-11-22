import { useState, useRef, useEffect } from "react";
import { Bell, UserCircle, LogOut, Menu, Radio } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { getFileUrl } from "../../utils/api";
import Loader from "../common/Loader";

export default function Header({ setMobileOpen }) {
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const { logout, user } = useAuth();
    const { isConnected } = useSocket();
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);
    const menuRef = useRef(null);

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
            navigate("/admin/login", { replace: true });
        } finally {
            setLoggingOut(false);
        }
    };

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowProfileMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <header className="header">
            <div className="header-left">
                {/* Mobile hamburger menu button */}
                <button
                    type="button"
                    className="header-mobile-toggle"
                    onClick={(e) => {
                        e.stopPropagation();
                        setMobileOpen?.(prev => !prev);
                    }}
                    aria-label="Toggle navigation drawer"
                >
                    <Menu size={20} />
                </button>

                <h2 className="header-title">
                    <span className="hidden sm:inline">Petrol Bunk Management System</span>
                    <span className="inline sm:hidden font-bold">Petrol Bunk</span>
                </h2>
            </div>
            <div className="header-right flex items-center gap-2 sm:gap-3">
                {/* Real-Time Forecourt Live Status */}
                <div
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                        isConnected
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                    title={isConnected ? "Forecourt Live Sync Connected" : "Connecting to Forecourt Live Feed..."}
                >
                    <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-400"}`} />
                    <span className="hidden md:inline">{isConnected ? "Forecourt Live" : "Connecting..."}</span>
                </div>

                <button className="header-icon-btn" aria-label="Notifications">
                    <Bell size={20} className="header-icon" />
                </button>

                <div className="profile-menu" ref={menuRef}>
                    <button
                        className="profile-btn flex items-center justify-center"
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        aria-label="User profile menu"
                    >
                        {user?.profile_image ? (
                            <img
                                src={getFileUrl(user.profile_image)}
                                alt={user?.username || "Profile"}
                                className="w-8 h-8 rounded-full object-cover border border-neutral-300"
                            />
                        ) : (
                            <UserCircle size={34} />
                        )}
                    </button>

                    {showProfileMenu && (
                        <div className="profile-dropdown">
                            <div className="profile-info">
                                <span className="profile-name">
                                    {user?.username || "Admin"}
                                </span>
                                <span className="profile-role">
                                    {user?.role || "Administrator"}
                                </span>
                            </div>

                            <button className="logout-btn" onClick={handleLogout} disabled={loggingOut}>
                                {loggingOut ? <Loader size="xs" variant="neutral" /> : <LogOut size={18} />}
                                <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
