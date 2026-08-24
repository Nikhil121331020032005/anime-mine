import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import DashboardCard from '../components/DashboardCard';
import api from '../services/api';
import { Eye, BookOpen, Clock } from 'lucide-react';

export default function Dashboard() {
    const { user, isLoading: authLoading } = useContext(AuthContext);
    const navigate = useNavigate();

    const [userAnime, setUserAnime] = useState([]);
    const [activeTab, setActiveTab] = useState('watching');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUserAnime = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.get('/anime/my-list');
            setUserAnime(response.data);
        } catch (err) {
            console.error("Failed to fetch user anime:", err);
            setError(err.response?.data?.message || "Failed to load your lists");
        } finally {
            setIsLoading(false);
        }
    };

    // Handle status update from child component
    const handleUpdateStatus = (animeId, newStatus) => {
        setUserAnime(userAnime.map(anime =>
            anime._id === animeId ? { ...anime, status: newStatus } : anime
        ));
    };

    // Handle delete from child component
    const handleDelete = async (animeId) => {
        if (!window.confirm('Remove this anime from your list?')) return;

        try {
            await api.delete(`/anime/${animeId}`);
            setUserAnime(userAnime.filter(anime => anime._id !== animeId));
        } catch (err) {
            console.error("Failed to delete anime:", err);
            alert("Failed to remove anime");
        }
    };

    // Show loading while checking auth
    if (authLoading) {
        return (
            <div className="flex justify-center items-center h-[50vh]">
                <p className="text-muted-foreground animate-pulse">Checking authentication...</p>
            </div>
        );
    }

    // Redirect if not logged in
    if (!user) {
        navigate('/discover', { replace: true });
        return null;
    }

    // Fetch data on mount
    useEffect(() => {
        fetchUserAnime();
    }, []);

    // Filter and calculate
    const filteredAnime = userAnime.filter(anime => anime.status === activeTab);
    const tabs = [
        { id: 'watching', label: 'Watching', icon: Eye, count: userAnime.filter(a => a.status === 'watching').length },
        { id: 'watched', label: 'Watched', icon: BookOpen, count: userAnime.filter(a => a.status === 'watched').length },
        { id: 'will-watch', label: 'Will Watch', icon: Clock, count: userAnime.filter(a => a.status === 'will-watch').length },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Anime Lists</h1>
                <p className="text-muted-foreground">Manage your watched, watching, and will-watch anime.</p>
            </div>

            <div className="flex gap-2 border-b">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                                activeTab === tab.id
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                                activeTab === tab.id ? 'bg-primary text-primary-foreground' : 'bg-muted'
                            }`}>
                                {tab.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {error && (
                <div className="p-4 text-center text-red-500 bg-red-50 rounded-lg border border-red-200">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {isLoading ? (
                    [...Array(4)].map((_, i) => (
                        <div key={i} className="space-y-3">
                            <Skeleton className="h-64 w-full rounded-lg" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                        </div>
                    ))
                ) : filteredAnime.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-muted-foreground">
                        <p className="text-lg font-medium">No anime in {activeTab} list</p>
                        <Button variant="outline" className="mt-4" onClick={() => navigate('/discover')}>
                            Discover Anime
                        </Button>
                    </div>
                ) : (
                    filteredAnime.map((anime) => (
                        <DashboardCard
                            key={anime._id}
                            anime={anime}
                            onUpdate={handleUpdateStatus}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
}