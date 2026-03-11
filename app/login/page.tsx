'use client';

import { useActionState } from 'react';
import { authenticate } from '@/app/lib/actions';
import Link from 'next/link';

export default function LoginPage() {
    const [errorMessage, formAction, isPending] = useActionState(
        authenticate,
        undefined,
    );

    return (
        <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
            {/* Left panel — decorative */}
            <div
                className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12"
                style={{ background: 'var(--text-primary)' }}
            >
                {/* Grain texture overlay */}
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
                        backgroundSize: '200px 200px',
                    }}
                />
                {/* Accent circle */}
                <div
                    className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-10"
                    style={{ background: 'var(--accent)' }}
                />
                <div
                    className="absolute -top-20 -left-20 w-72 h-72 rounded-full opacity-5"
                    style={{ background: 'var(--accent)' }}
                />

                {/* Logo */}
                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-lg"
                            style={{ background: 'var(--accent)', color: 'var(--text-primary)' }}
                        >
                            PF
                        </div>
                        <span className="font-display text-xl font-semibold" style={{ color: 'var(--accent)' }}>
                            Pixel Flow
                        </span>
                    </div>
                </div>

                {/* Quote */}
                <div className="relative z-10 space-y-6">
                    <blockquote
                        className="font-display text-4xl font-light leading-snug"
                        style={{ color: 'rgba(255,255,255,0.9)' }}
                    >
                        "Cada álbum conta<br />
                        <em style={{ color: 'var(--accent)' }}>uma história</em><br />
                        única."
                    </blockquote>
                    <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                        Gestão completa da produção<br />de álbuns fotográficos
                    </p>
                </div>

                {/* Bottom decoration */}
                <div className="relative z-10 flex gap-2">
                    {['var(--accent)', 'rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)'].map((c, i) => (
                        <div key={i} className="h-1 rounded-full" style={{ background: c, width: i === 0 ? '32px' : '8px' }} />
                    ))}
                </div>
            </div>

            {/* Right panel — form */}
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="w-full max-w-md animate-fade-up">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-10">
                        <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold"
                            style={{ background: 'var(--accent)', color: 'var(--text-primary)' }}
                        >
                            PF
                        </div>
                        <span className="font-display text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                            Pixel Flow
                        </span>
                    </div>

                    <div className="mb-10">
                        <h1
                            className="font-display text-3xl font-semibold mb-2"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            Bem-vindo de volta
                        </h1>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Entre na sua conta para continuar
                        </p>
                    </div>

                    <form action={formAction} className="space-y-5">
                        <div>
                            <label
                                className="block text-sm font-medium mb-2"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="seu@email.com"
                                required
                                className="w-full px-4 py-3 rounded-xl text-sm transition-all"
                                style={{
                                    background: 'var(--surface)',
                                    border: '1.5px solid var(--border)',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                }}
                                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                            />
                        </div>

                        <div>
                            <label
                                className="block text-sm font-medium mb-2"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                Senha
                            </label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                required
                                minLength={6}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 rounded-xl text-sm transition-all"
                                style={{
                                    background: 'var(--surface)',
                                    border: '1.5px solid var(--border)',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                }}
                                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                            />
                        </div>

                        {errorMessage && (
                            <div
                                className="px-4 py-3 rounded-xl text-sm"
                                style={{ background: 'var(--red-light)', color: 'var(--red)' }}
                            >
                                {errorMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isPending}
                            className="w-full py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-60"
                            style={{
                                background: isPending ? 'var(--text-muted)' : 'var(--text-primary)',
                                color: 'var(--bg)',
                                letterSpacing: '0.02em',
                            }}
                        >
                            {isPending ? 'Entrando...' : 'Entrar'}
                        </button>

                        <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                            Não tem uma conta?{' '}
                            <Link
                                href="/register"
                                className="font-medium transition-colors"
                                style={{ color: 'var(--accent-dark)' }}
                            >
                                Registre-se
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
