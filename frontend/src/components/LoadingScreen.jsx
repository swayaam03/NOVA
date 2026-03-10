import React, { useState, useEffect } from 'react';

const LoadingScreen = ({ onComplete }) => {
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        const fadeTimer = setTimeout(() => setFadeOut(true), 2200);
        const doneTimer = setTimeout(() => onComplete && onComplete(), 2800);
        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(doneTimer);
        };
    }, [onComplete]);

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ffffff',
                transition: 'opacity 0.6s ease',
                opacity: fadeOut ? 0 : 1,
                pointerEvents: fadeOut ? 'none' : 'all',
            }}
        >
            {/* Logo */}
            <div style={{ marginBottom: '24px' }}>
                <img
                    src="/assets/nova-logo-light.png"
                    alt="NOVA Logo"
                    style={{
                        height: '96px',
                        width: 'auto',
                        objectFit: 'contain',
                        animation: 'novaLogoFadeIn 0.7s ease forwards',
                    }}
                />
            </div>

            {/* Brand Name */}
            <h1
                style={{
                    fontSize: '2.5rem',
                    fontWeight: 900,
                    color: '#111827',
                    letterSpacing: '-0.04em',
                    marginBottom: '8px',
                    animation: 'novaLogoFadeIn 0.7s ease 0.15s both',
                }}
            >
                NOVA
            </h1>

            {/* Tagline */}
            <p
                style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#6b7280',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '48px',
                    animation: 'novaLogoFadeIn 0.7s ease 0.3s both',
                }}
            >
                Neural Optimization &amp; Vision Analytics
            </p>

            {/* Loading indicator */}
            <div style={{ animation: 'novaLogoFadeIn 0.7s ease 0.45s both' }}>
                <p
                    style={{
                        fontSize: '0.75rem',
                        color: '#9ca3af',
                        fontWeight: 500,
                        marginBottom: '12px',
                        textAlign: 'center',
                    }}
                >
                    Initializing Traffic Intelligence...
                </p>
                <div
                    style={{
                        width: '180px',
                        height: '3px',
                        background: '#e5e7eb',
                        borderRadius: '9999px',
                        overflow: 'hidden',
                        margin: '0 auto',
                    }}
                >
                    <div
                        style={{
                            height: '100%',
                            background: '#111827',
                            borderRadius: '9999px',
                            animation: 'novaLoadBar 2s ease forwards',
                        }}
                    />
                </div>
            </div>

            {/* Keyframes injected inline */}
            <style>{`
                @keyframes novaLogoFadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes novaLoadBar {
                    0%   { width: 0%; }
                    60%  { width: 80%; }
                    100% { width: 100%; }
                }
            `}</style>
        </div>
    );
};

export default LoadingScreen;
