"use client";

import { signOut } from "next-auth/react";
import { LogOut, User as UserIcon, Shield } from "lucide-react";
import { useState } from "react";
import { User } from "next-auth";

export function UserMenu({ user }: { user: User }) {
    const [isOpen, setIsOpen] = useState(false);

    const initials = user.name
        ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
        : '?';

    return (
        <div className="relative flex items-center">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-colors"
                style={{ background: isOpen ? 'var(--surface-2)' : 'transparent' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                onMouseLeave={e => !isOpen && (e.currentTarget.style.background = 'transparent')}
            >
                <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: 'var(--accent-light)', color: 'var(--accent-dark)' }}
                >
                    {initials}
                </div>
                <div className="text-left hidden md:block">
                    <p className="text-sm font-medium leading-tight" style={{ color: 'var(--text-primary)' }}>
                        {user.name || 'Usuário'}
                    </p>
                </div>
            </button>

            {isOpen && (
                <div
                    className="absolute right-0 top-full mt-2 w-52 rounded-xl py-1.5 z-50 animate-fade-in"
                    style={{
                        background: 'var(--surface)',
                        border: '1.5px solid var(--border)',
                        boxShadow: '0 8px 24px rgba(26,23,20,0.1)',
                    }}
                >
                    <div
                        className="px-4 py-3 mb-1"
                        style={{ borderBottom: '1px solid var(--border)' }}
                    >
                        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {user.name || 'Usuário'}
                        </p>
                        <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                            {user.email}
                        </p>
                    </div>

                    {user.email !== 'admin@pixel.com' && (
                        <a
                            href="/profile"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                            style={{ color: 'var(--text-secondary)' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                            <UserIcon className="w-4 h-4" />
                            Meu Perfil
                        </a>
                    )}

                    {user.role === 'ADMIN' && (
                        <a
                            href="/admin/users"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                            style={{ color: 'var(--text-secondary)' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                            <Shield className="w-4 h-4" />
                            Painel Admin
                        </a>
                    )}

                    <div style={{ borderTop: '1px solid var(--border)', marginTop: '4px', paddingTop: '4px' }}>
                        <button
                            onClick={() => signOut({ callbackUrl: '/login' })}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                            style={{ color: 'var(--red)' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--red-light)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                            <LogOut className="w-4 h-4" />
                            Sair
                        </button>
                    </div>
                </div>
            )}

            {isOpen && (
                <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            )}
        </div>
    );
}
