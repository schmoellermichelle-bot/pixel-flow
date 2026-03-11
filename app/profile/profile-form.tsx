"use client";

import { useActionState } from 'react';
import { updateProfile } from '@/app/lib/actions';

export function ProfileForm({ user }: { user: { name?: string | null; email?: string | null } }) {
    const [state, action, isPending] = useActionState(updateProfile, undefined);

    return (
        <form action={action} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700">Nome</label>
                <input
                    type="text"
                    name="name"
                    defaultValue={user.name || ''}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                    type="email"
                    value={user.email || ''}
                    disabled
                    className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-500 shadow-sm sm:text-sm cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-gray-500">O email não pode ser alterado.</p>
            </div>
            <div className="pt-4 border-t border-gray-100">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Alterar Senha</h3>
                <label className="block text-sm font-medium text-gray-700">Nova Senha</label>
                <input
                    type="password"
                    name="password"
                    placeholder="Deixe em branco para manter a atual"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    minLength={6}
                />
            </div>

            {state && (
                <div className={`text-sm ${state.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
                    {state}
                </div>
            )}

            <div className="pt-4">
                <button
                    type="submit"
                    disabled={isPending}
                    className="w-full flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                >
                    {isPending ? 'Salvando...' : 'Salvar Alterações'}
                </button>
            </div>
        </form>
    );
}
