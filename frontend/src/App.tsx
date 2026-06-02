import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from './firebase';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Users, Package, FileText } from 'lucide-react';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import CustomersPage from './pages/CustomersPage';
import ItemsPage from './pages/ItemsPage';
import InvoicesPage from './pages/InvoicesPage';

const HomePage = () => {
    const navigate = useNavigate();

    const cards = [
        { title: 'Customers', description: 'Manage your customer records', icon: Users, color: 'blue', path: '/customers' },
        { title: 'Items', description: 'Manage your product catalog', icon: Package, color: 'green', path: '/items' },
        { title: 'Invoices', description: 'Create and manage invoices', icon: FileText, color: 'purple', path: '/invoices' },
    ];

    const colorMap: any = {
        blue: { bg: 'bg-blue-100', icon: 'text-blue-600', button: 'bg-blue-600 hover:bg-blue-700' },
        green: { bg: 'bg-green-100', icon: 'text-green-600', button: 'bg-green-600 hover:bg-green-700' },
        purple: { bg: 'bg-purple-100', icon: 'text-purple-600', button: 'bg-purple-600 hover:bg-purple-700' },
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-gray-800 mb-3">Welcome to POS System</h1>
                <p className="text-gray-500 text-lg">Manage your customers, items and invoices</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cards.map((card) => {
                    const Icon = card.icon;
                    const colors = colorMap[card.color];
                    return (
                        <div key={card.path} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className={`${colors.bg} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                                <Icon className={colors.icon} size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-800 mb-2">{card.title}</h2>
                            <p className="text-gray-500 text-sm mb-4">{card.description}</p>
                            <button onClick={() => navigate(card.path)} className={`${colors.button} text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium`}>
                                Go to {card.title}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

function App() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (u) => {
            setUser(u);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500 text-lg">Loading...</p>
            </div>
        );
    }

    if (!user) {
        return <LoginPage />;
    }

    return (
        <BrowserRouter>
            <div className="min-h-screen bg-gray-50">
                <Navbar user={user} />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/customers" element={<CustomersPage />} />
                    <Route path="/items" element={<ItemsPage />} />
                    <Route path="/invoices" element={<InvoicesPage />} />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;