"use client";

import { signOut } from "next-auth/react";
import { LogOut, User as UserIcon } from "lucide-react";
import { useState } from "react";

import { User } from "next-auth";

export function UserMenu({ user }: { user: User }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative flex items-center">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors"
            >
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                    <UserIcon className="w-4 h-4" />
                </div>
                <div className="text-left hidden md:block">
                    <p className="text-sm font-medium text-gray-900">{user.name || 'Usuário'}</p>
                    <p className="text-xs text-gray-500 truncate max-w-[150px]">{user.email}</p>
                </div>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-100 py-1 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-gray-100 md:hidden">
                        <p className="text-sm font-medium text-gray-900">{user.name || 'Usuário'}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>

                    {user.email !== 'admin@pixel.com' && (
                        <a
                            href="/profile"
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                            <UserIcon className="w-4 h-4" />
                            Perfil
                        </a>
                    )}

                    {user.role === 'ADMIN' && (
                        <a
                            href="/admin/users"
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                            <span className="w-4 h-4 flex items-center justify-center font-bold">A</span>
                            Usuários (Admin)
                        </a>
                    )}

                    <button
                        onClick={() => signOut({ callbackUrl: '/login' })}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                        <LogOut className="w-4 h-4" />
                        Sair
                    </button>
                </div>
            )}

            {/* Backdrop to close */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-transparent"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
}
