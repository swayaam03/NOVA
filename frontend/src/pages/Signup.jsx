import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../services/api';

const Signup = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Operator');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSignup = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await fetch(apiUrl('/api/auth/register'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Signup failed');
            }

            login(data.token);
            navigate(role === 'People' ? '/people' : '/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col md:flex-row font-sans overflow-x-hidden">
            {/* Left Pane - Branding */}
            <div className="w-full md:w-[45%] lg:w-[40%] bg-[#050505] text-white flex flex-col justify-center p-10 md:p-16 lg:p-24 relative overflow-hidden min-h-[40vh] md:min-h-screen">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle at top left, #ffffff 0%, transparent 60%)' }}></div>
                
                <div className="relative z-10 flex flex-col h-full justify-between">
                    <div className="hidden md:block">
                        {/* Empty top spacer */}
                    </div>

                    <div className="flex flex-col items-start gap-2 my-auto md:my-0">
                        <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mb-6 overflow-hidden">
                            <img
                                src="/assets/nova-logo-light.png"
                                alt="NOVA Logo"
                                className="h-8 w-auto object-contain scale-110"
                            />
                        </div>
                        <div className="font-display leading-[1.1] tracking-tight uppercase">
                            <h1 className="text-6xl md:text-7xl lg:text-8xl font-black mb-6 tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-gray-500 pr-4 pb-2">NOVA</h1>
                            <h2 className="text-xl md:text-2xl lg:text-3xl font-light tracking-[0.15em] text-gray-300 leading-snug">
                                Neural <br/> Analytics <br/> <span className="font-serif italic font-normal text-white/50 lowercase text-2xl md:text-3xl">&</span> Vision <br/> Optimization
                            </h2>
                        </div>
                    </div>

                    <div className="hidden md:flex gap-4 opacity-100 justify-start mt-8">
                        {/* Standard Social Icon placeholders mimicking inspiration */}
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black">
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black">
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black">
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Pane - Form */}
            <div className="w-full md:flex-1 bg-white text-gray-900 flex items-center justify-center p-8 md:p-16 lg:p-24 relative">
                <div className="w-full max-w-sm ml-0 lg:ml-0 md:pl-8">
                    <h2 className="text-3xl lg:text-4xl font-bold mb-10 tracking-tight">Sign Up</h2>

                    {error && (
                        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 font-medium text-sm text-red-700 items-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSignup} className="space-y-4">
                        <div>
                            <input
                                type="text"
                                required
                                className="w-full px-5 py-4 bg-gray-100 border border-gray-200 text-black placeholder-gray-500 focus:bg-white focus:ring-1 focus:ring-black focus:border-black transition-all outline-none"
                                placeholder="Full Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>

                        <div>
                            <input
                                type="email"
                                required
                                className="w-full px-5 py-4 bg-gray-100 border border-gray-200 text-black placeholder-gray-500 focus:bg-white focus:ring-1 focus:ring-black focus:border-black transition-all outline-none"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div>
                            <input
                                type="password"
                                required
                                className="w-full px-5 py-4 bg-gray-100 border border-gray-200 text-black placeholder-gray-500 focus:bg-white focus:ring-1 focus:ring-black focus:border-black transition-all outline-none"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <div>
                            <select
                                className="w-full px-5 py-4 bg-gray-100 border border-gray-200 text-black focus:bg-white focus:ring-1 focus:ring-black focus:border-black transition-all outline-none appearance-none"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="Admin">Admin</option>
                                <option value="ambulance">Ambulance (Emergency Services)</option>
                                <option value="People">People (Request Ambulance)</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full bg-[#050505] text-white font-bold tracking-widest uppercase py-4 transition-all hover:bg-gray-800 active:scale-[0.99] mt-4
                  ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? 'Registering...' : 'Sign Up'}
                        </button>
                    </form>

                    <div className="mt-8 text-left">
                        <p className="text-sm text-gray-500 font-medium">
                            Already have an account?{' '}
                            <Link to="/login" className="text-black hover:underline underline-offset-4 font-bold transition-all">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
