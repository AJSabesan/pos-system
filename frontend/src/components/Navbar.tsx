import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Users, Package, FileText, LogOut } from 'lucide-react';
import { signOut, type User } from 'firebase/auth';
import { auth } from '../firebase';

interface NavbarProps {
    user: User;
}

const Navbar = ({ user }: NavbarProps) => {
    const location = useLocation();

    const navItems = [
        { path: '/customers', label: 'Customers', icon: Users },
        { path: '/items', label: 'Items', icon: Package },
        { path: '/invoices', label: 'Invoices', icon: FileText },
    ];

    const handleLogout = async () => {
        await signOut(auth);
    };

    return (
        <nav className="bg-gradient-to-r from-blue-700 to-blue-500 shadow-lg">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl">
                        <ShoppingCart size={24} />
                        POS System
                    </Link>

                    <div className="flex gap-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 text-sm font-medium
                    ${isActive ? 'bg-white text-blue-700' : 'text-white hover:bg-blue-600'}`}
                                >
                                    <Icon size={16} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-3">
                        {user.photoURL && (
                            <img
                                src={user.photoURL}
                                alt={user.displayName || 'User'}
                                className="w-8 h-8 rounded-full border-2 border-white"
                            />
                        )}
                        <span className="text-white text-sm font-medium">
                            {user.displayName}
                        </span>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1 bg-white text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors"
                        >
                            <LogOut size={14} />
                            Logout
                        </button>
                    </div>

                </div>
            </div>
        </nav>
    );
};

export default Navbar;