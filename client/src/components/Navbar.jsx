import { NavLink, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext'; // <-- FIXED: Default import
import { Button } from '@/components/ui/button';
import { LogOut, UserPlus, LogIn } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/discover');
    };

    const getLinkClass = ({ isActive }) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
        }`;

    return (
        <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <NavLink to="/discover" className="text-xl font-bold tracking-tight text-primary">
                    AnimeMine
                </NavLink>

                <div className="flex items-center gap-6">
                    <NavLink to="/discover" className={getLinkClass}>
                        Discover
                    </NavLink>

                    {user && (
                        <NavLink to="/dashboard" className={getLinkClass}>
                            My Lists
                        </NavLink>
                    )}
                </div>

                {/* Auth Buttons */}
                <div className="flex items-center gap-3">
                    {user ? (
                        <>
                            <span className="text-sm font-medium text-muted-foreground hidden sm:block">
                                Hi, {user.username}
                            </span>
                            <Button variant="outline" size="sm" onClick={handleLogout}>
                                <LogOut className="w-4 h-4 mr-2" /> Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            {/* FIX: Removed asChild, using onClick and navigate instead */}
                            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                                <LogIn className="w-4 h-4 mr-2" /> Login
                            </Button>
                            <Button size="sm" onClick={() => navigate('/register')}>
                                <UserPlus className="w-4 h-4 mr-2" /> Register
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}