import prisma from '@/lib/prisma';
import { approveUser } from '../actions';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { User as UserDetail } from 'lucide-react';
import { UserMenu } from '@/app/components/user-menu';
import { ApproveButton } from './ApproveButton';

export default async function AdminUsersPage() {
    const session = await auth();

    // @ts-ignore
    if (session?.user?.role !== 'ADMIN') {
        redirect('/');
    }

    const users = await prisma.user.findMany({
        where: { approved: false },
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white shadow">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-gray-500 hover:text-gray-700">← Voltar</Link>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Aprovação de Usuários</h1>
                    </div>
                    {session.user && <UserMenu user={session.user} />}
                </div>
            </header>
            <main className="flex-1 py-10">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="bg-white shadow overflow-hidden sm:rounded-md">
                        {users.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">
                                Nenhum usuário pendente de aprovação.
                            </div>
                        ) : (
                            <ul role="list" className="divide-y divide-gray-200">
                                {users.map((user: any) => (
                                    <li key={user.id} className="flex items-center justify-between px-4 py-4 sm:px-6">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <span className="inline-block h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                                                    <UserDetail className="h-6 w-6 text-gray-500" />
                                                </span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="font-medium text-gray-900">{user.name || 'Sem nome'}</div>
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                                <div className="text-xs text-gray-400">Cadastrado em: {user.createdAt.toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                        <div>
                                            <ApproveButton userId={user.id} />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
