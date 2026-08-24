import { useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, MoreVertical } from 'lucide-react';
import api from '../services/api';

export default function DashboardCard({ anime, onUpdate, onDelete }) {
    const [isUpdating, setIsUpdating] = useState(false);

    const handleStatusChange = async (newStatus) => {
        setIsUpdating(true);
        try {
            await api.put(`/anime/${anime._id}`, { status: newStatus });
            onUpdate(anime._id, newStatus);
        } catch (err) {
            console.error("Failed to update status:", err);
            alert("Failed to update status");
        } finally {
            setIsUpdating(false);
        }
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'watching': return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'watched': return 'bg-green-100 text-green-800 border-green-300';
            case 'will-watch': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusLabel = (status) => {
        switch(status) {
            case 'watching': return ' Watching';
            case 'watched': return '✅ Watched';
            case 'will-watch': return '🔖 Will Watch';
            default: return status;
        }
    };

    return (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                <img
                    src={anime.poster}
                    alt={anime.title}
                    className="object-cover w-full h-full"
                />
            </div>

            <CardContent className="p-4">
                <h3 className="font-semibold text-lg line-clamp-2 mb-2" title={anime.title}>
                    {anime.title}
                </h3>

                {/* Status Badge */}
                <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(anime.status)}`}>
                    {getStatusLabel(anime.status)}
                </div>
            </CardContent>

            <CardFooter className="p-4 pt-0 flex flex-col gap-2">
                {/* Status Change Dropdown */}
                <div className="w-full space-y-1">
                    <label className="text-xs text-muted-foreground font-medium">Change Status:</label>
                    <select
                        value={anime.status}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        disabled={isUpdating}
                        className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50"
                    >
                        <option value="watching"> Watching</option>
                        <option value="watched">✅ Watched</option>
                        <option value="will-watch">🔖 Will Watch</option>
                    </select>
                </div>

                {/* Delete Button */}
                <Button
                    variant="destructive"
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => onDelete(anime._id)}
                    disabled={isUpdating}
                >
                    <Trash2 className="w-4 h-4 mr-2" /> Remove
                </Button>
            </CardFooter>
        </Card>
    );
}