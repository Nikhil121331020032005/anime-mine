import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Star, Calendar, Film, Tv } from 'lucide-react';

export default function AnimeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [anime, setAnime] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAnimeDetails = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const response = await fetch(`https://api.jikan.moe/v4/anime/${id}/full`);
                if (!response.ok) throw new Error('Failed to fetch anime details');
                const data = await response.json();
                setAnime(data.data);
            } catch (err) {
                console.error(err);
                setError('Failed to load anime details');
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnimeDetails();
    }, [id]);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Button variant="ghost" onClick={() => navigate('/discover')}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Discover
                </Button>
                <Skeleton className="h-[400px] w-full rounded-lg" />
            </div>
        );
    }

    if (error || !anime) {
        return (
            <div className="text-center py-12">
                <p className="text-red-500 mb-4">{error || 'Anime not found'}</p>
                <Button onClick={() => navigate('/discover')}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Discover
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Button variant="ghost" onClick={() => navigate('/discover')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Discover
            </Button>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Poster */}
                <div className="md:col-span-1">
                    <img
                        src={anime.images.jpg.large_image_url}
                        alt={anime.title}
                        className="w-full rounded-lg shadow-lg"
                    />
                </div>

                {/* Details */}
                <div className="md:col-span-2 space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">{anime.title}</h1>
                        {anime.title_english && (
                            <p className="text-muted-foreground">{anime.title_english}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1 rounded-full">
                            <Star className="w-4 h-4 text-yellow-600" />
                            <span className="font-semibold">{anime.score || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-blue-100 px-3 py-1 rounded-full">
                            <Film className="w-4 h-4 text-blue-600" />
                            <span>{anime.type}</span>
                        </div>
                        {anime.episodes && (
                            <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full">
                                <Tv className="w-4 h-4 text-green-600" />
                                <span>{anime.episodes} episodes</span>
                            </div>
                        )}
                        {anime.aired?.string && (
                            <div className="flex items-center gap-2 bg-purple-100 px-3 py-1 rounded-full">
                                <Calendar className="w-4 h-4 text-purple-600" />
                                <span>{anime.aired.string}</span>
                            </div>
                        )}
                    </div>

                    {anime.genres && anime.genres.length > 0 && (
                        <div>
                            <h3 className="font-semibold mb-2">Genres:</h3>
                            <div className="flex flex-wrap gap-2">
                                {anime.genres.map((genre) => (
                                    <span
                                        key={genre.mal_id}
                                        className="px-3 py-1 bg-muted rounded-full text-sm"
                                    >
                                        {genre.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <h3 className="font-semibold mb-2">Synopsis:</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            {anime.synopsis || 'No synopsis available.'}
                        </p>
                    </div>

                    {anime.trailer?.url && (
                        <div>
                            <h3 className="font-semibold mb-2">Trailer:</h3>
                            <a
                                href={anime.trailer.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                            >
                                Watch Trailer →
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}