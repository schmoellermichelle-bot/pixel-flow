import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ProfileForm } from './profile-form';

export default async function ProfilePage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white shadow">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-gray-500 hover:text-gray-700">← Voltar</Link>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Meu Perfil</h1>
                    </div>
                </div>
            </header>
            <main className="flex-1 py-10">
                <div className="mx-auto max-w-xl sm:px-6 lg:px-8">
                    <div className="bg-white p-8 shadow rounded-lg">
                        <ProfileForm user={session.user} />
                    </div>
                </div>
            </main>
        </div>
    );
}
