import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bookmark, Check, Clock } from 'lucide-react';
import api from '../services/api';

export default function AnimeCard({ anime, onRequireLogin }) {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [isAdding, setIsAdding] = useState(false);

    const handleAddToList = async (status) => {
        if (!user) {
            // Signal to parent that login is needed
            onRequireLogin();
            return;
        }

        setIsAdding(true);
        try {
            await api.post('/anime/add', {
                animeId: anime.mal_id,
                title: anime.title,
                poster: anime.images.jpg.large_image_url || anime.images.jpg.image_url,
                status: status
            });
            alert(`Added "${anime.title}" to your ${status} list!`);
        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.message || 'Failed to add anime';
            alert(errorMsg);
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col h-full"
              onClick={() => navigate(`/anime/${anime.mal_id}`)}
        >
            <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                <img
                    src={anime.images?.jpg?.large_image_url || anime.images.jpg.image_url}
                    alt={anime.title}
                    className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    ⭐ {anime.score || 'N/A'}
                </div>
            </div>

            <CardContent className="p-4 flex-1">
                <h3 className="font-semibold text-lg line-clamp-2 mb-1">{anime.title}</h3>
                <p className="text-sm text-muted-foreground">
                    {anime.type} • {anime.episodes || '?'} eps
                </p>
            </CardContent>

            <CardFooter className="p-4 pt-0 flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2 w-full">
                    <Button variant="outline" size="sm" onClick={() => handleAddToList('watching')} disabled={isAdding}>
                        <Clock className="w-4 h-4 mr-1" /> Watching
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleAddToList('will-watch')} disabled={isAdding}>
                        <Bookmark className="w-4 h-4 mr-1" /> Will Watch
                    </Button>
                </div>
                <Button variant="secondary" size="sm" className="w-full" onClick={() => handleAddToList('watched')} disabled={isAdding}>
                    <Check className="w-4 h-4 mr-1" /> Watched
                </Button>
            </CardFooter>
        </Card>
    );
}