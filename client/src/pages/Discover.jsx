import { useState, useEffect, useCallback, useRef } from 'react';
import LoginDialog from '../components/LoginDialog';
import AnimeCard from '../components/AnimeCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Search } from 'lucide-react';

export default function Discover() {
    const [animeList, setAnimeList] = useState([]);
    const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const debounceTimerRef = useRef(null);

    const handleRequireLogin = () => {
        setIsLoginDialogOpen(true);
    };

    // Retry logic with exponential backoff
    const fetchWithRetry = useCallback(async (url, maxRetries = 3) => {
        let lastError;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

                const response = await fetch(url, { signal: controller.signal });
                clearTimeout(timeoutId);

                if (response.status === 504 || response.status === 503) {
                    lastError = new Error(
                        `Service temporarily unavailable (${response.status}). Retrying...`
                    );

                    if (attempt < maxRetries) {
                        // Exponential backoff: 1s, 2s, 4s
                        const waitTime = Math.pow(2, attempt - 1) * 1000;
                        console.log(`Retry attempt ${attempt}/${maxRetries} after ${waitTime}ms`);
                        await new Promise(resolve => setTimeout(resolve, waitTime));
                        continue;
                    }
                    throw lastError;
                }

                if (!response.ok) {
                    throw new Error(`API error: ${response.status} ${response.statusText}`);
                }

                const data = await response.json();
                return data;

            } catch (err) {
                lastError = err;

                if (err.name === 'AbortError') {
                    throw new Error('Request timeout. Please try again.');
                }

                if (attempt < maxRetries) {
                    const waitTime = Math.pow(2, attempt - 1) * 1000;
                    console.log(`Retry attempt ${attempt}/${maxRetries} after ${waitTime}ms`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                } else {
                    throw err;
                }
            }
        }

        throw lastError;
    }, []);

    const fetchAnime = useCallback(async (query = '') => {
        setIsLoading(true);
        setError(null);

        try {
            const url = query
                ? `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=25`
                : 'https://api.jikan.moe/v4/top/anime?limit=25';

            console.log('Fetching:', url);

            const data = await fetchWithRetry(url);
            const rawList = data.data || [];
            const finalList = query ? rawList.slice(0, 12) : rawList;

            setAnimeList(finalList);
        } catch (err) {
            console.error('Failed to fetch anime:', err);
            setError(
                err.message ||
                'Failed to load anime. The MyAnimeList API may be temporarily down. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    }, [fetchWithRetry]);

    // Fetch top anime on component mount
    useEffect(() => {
        fetchAnime();
    }, [fetchAnime]);

    // Debounced search handler
    const handleSearch = (e) => {
        e.preventDefault();

        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        if (searchQuery.trim()) {
            setIsLoading(true);
            debounceTimerRef.current = setTimeout(() => {
                fetchAnime(searchQuery);
            }, 500); // Wait 500ms after user stops typing
        }
    };

    const handleInputChange = (e) => {
        setSearchQuery(e.target.value);
    };

    // Cleanup debounce timer on unmount
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Discover Anime</h1>
                    <p className="text-muted-foreground">Find your next favorite show.</p>
                </div>

                <form onSubmit={handleSearch} className="flex w-full max-w-sm items-center space-x-2">
                    <Input
                        type="text"
                        placeholder="Search anime..."
                        value={searchQuery}
                        onChange={handleInputChange}
                        disabled={isLoading}
                    />
                    <Button type="submit" disabled={isLoading}>
                        <Search className="w-4 h-4 mr-2" />
                        {isLoading ? 'Loading...' : 'Search'}
                    </Button>
                </form>
            </div>

            {error && (
                <div className="p-4 text-center text-red-500 bg-red-50 rounded-lg border border-red-200">
                    <p className="font-medium">Error: {error}</p>
                    <Button
                        variant="outline"
                        className="mt-2"
                        onClick={() => fetchAnime(searchQuery)}
                        disabled={isLoading}
                    >
                        Try Again
                    </Button>
                </div>
            )}

            {animeList.length === 0 && !isLoading && !error && (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No anime found. Try a different search!</p>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {isLoading ? (
                    [...Array(8)].map((_, i) => (
                        <Card key={i} className="overflow-hidden">
                            <Skeleton className="h-64 w-full" />
                            <CardContent className="p-4">
                                <Skeleton className="h-6 w-3/4 mb-2" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    animeList.map((anime) => (
                        <AnimeCard
                            key={anime.mal_id}
                            anime={anime}
                            onRequireLogin={handleRequireLogin}
                        />
                    ))
                )}
            </div>

            <LoginDialog
                isOpen={isLoginDialogOpen}
                onOpenChange={setIsLoginDialogOpen}
            />
        </div>
    );
}