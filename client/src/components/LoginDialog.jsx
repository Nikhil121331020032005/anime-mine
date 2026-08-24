import { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function LoginDialog({ isOpen, onOpenChange }) {
    const { login } = useContext(AuthContext);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const result = await login(username, password);

        if (result.success) {
            onOpenChange(false);
            setUsername('');
            setPassword('');
        } else {
            setError(result.message);
        }

        setIsLoading(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            {/* Force solid white background with inline style */}
            <DialogContent
                className="sm:max-w-[425px]"
                style={{
                    backgroundColor: 'white',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb'
                }}
            >
                <DialogHeader className="space-y-2">
                    <DialogTitle className="text-2xl font-bold text-gray-900">
                        Login to AnimeMine
                    </DialogTitle>
                    <DialogDescription className="text-gray-600 text-sm">
                        Enter your credentials to add this anime to your list.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleLoginSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="username" className="text-sm font-medium text-gray-700">Username</Label>
                        <Input
                            id="username"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoComplete="username"
                            className="h-10 border-gray-300"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                            className="h-10 border-gray-300"
                        />
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-sm text-red-600 font-medium">{error}</p>
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full h-10 mt-2 font-semibold bg-blue-600 hover:bg-blue-700"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Logging in...' : 'Login'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}