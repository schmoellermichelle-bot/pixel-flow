'use client';

import { useActionState } from 'react';
import { register } from '@/app/lib/actions';
import Link from 'next/link';

export default function RegisterPage() {
    const [errorMessage, formAction, isPending] = useActionState(
        register,
        undefined,
    );

    const inputStyle = {
        background: 'var(--surface)',
        border: '1.5px solid var(--border)',
        color: 'var(--text-primary)',
        outline: 'none',
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) =>
        (e.target.style.borderColor = 'var(--accent)');
    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) =>
        (e.target.style.borderColor = 'var(--border)');

    return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
            <div className="w-full max-w-md animate-fade-up">
                {/* Logo */}
                <div className="flex items-center gap-3 mb-10 justify-center">
                    <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold"
                        style={{ background: 'var(--text-primary)', color: 'var(--bg)' }}
                    >
                        PF
                    </div>
                    <span className="font-display text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Pixel Flow
                    </span>
                </div>

                <div
                    className="rounded-2xl p-8"
                    style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                >
                    <div className="mb-8">
                        <h1
                            className="font-display text-2xl font-semibold mb-1"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            Criar conta
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Sua conta precisa ser aprovada pelo admin para acessar.
                        </p>
                    </div>

                    <form action={formAction} className="space-y-4">
                        {[
                            { id: 'name', label: 'Nome completo', type: 'text', placeholder: 'Seu nome' },
                            { id: 'email', label: 'Email', type: 'email', placeholder: 'seu@email.com' },
                            { id: 'password', label: 'Senha', type: 'password', placeholder: '••••••••' },
                        ].map(({ id, label, type, placeholder }) => (
                            <div key={id}>
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {label}
                                </label>
                                <input
                                    id={id}
                                    type={type}
                                    name={id}
                                    placeholder={placeholder}
                                    required
                                    minLength={type === 'password' ? 6 : undefined}
                                    className="w-full px-4 py-3 rounded-xl text-sm transition-all"
                                    style={inputStyle}
                                    onFocus={handleFocus}
                                    onBlur={handleBlur}
                                />
                            </div>
                        ))}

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
                            className="w-full py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 mt-2"
                            style={{
                                background: 'var(--text-primary)',
                                color: 'var(--bg)',
                            }}
                        >
                            {isPending ? 'Criando...' : 'Criar conta'}
                        </button>

                        <p className="text-center text-sm pt-1" style={{ color: 'var(--text-muted)' }}>
                            Já tem uma conta?{' '}
                            <Link href="/login" className="font-medium" style={{ color: 'var(--accent-dark)' }}>
                                Entrar
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
