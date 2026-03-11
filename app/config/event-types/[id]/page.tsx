'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2, Trash2 } from 'lucide-react';

export default function EditEventTypePage() {
    const router = useRouter();
    const params = useParams();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [name, setName] = useState('');

    useEffect(() => {
        // In a real app we'd fetch specific item, but here we can just update via ID
        // Or fetch list and filter. For now, let's just fetch the item.
        // Wait, I created a list endpoint but not a 'get one' endpoint in the plan?
        // Actually, I can just rely on the user knowing what they are editing or fetch list.
        // Oops, I need to fetch the current name.
        // Let's implement a GET in the [id] route or just fetch all and find.
        // Assuming I didn't verify the GET [id] route exists.
        // Let's check the API route I created.

        // I created `app/api/config/event-types/[id]/route.ts` with PUT and DELETE.
        // I should stick to that. I can fetch ALL from the list endpoint and find the one I need.

        fetch('/api/config/event-types')
            .then(res => res.json())
            .then((data: any[]) => {
                const item = data.find((i: any) => i.id === params.id);
                if (item) {
                    setName(item.name);
                } else {
                    router.push('/config');
                }
            })
            .catch(console.error)
            .finally(() => setIsLoading(false));
    }, [params.id, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const res = await fetch(`/api/config/event-types/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name }),
            });

            if (!res.ok) throw new Error('Falha ao atualizar');

            router.push('/config');
            router.refresh();
        } catch (error) {
            console.error(error);
            alert('Erro ao atualizar');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Tem certeza que deseja remover este tipo de evento?')) return;
        setIsDeleting(true);

        try {
            const res = await fetch(`/api/config/event-types/${params.id}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Falha ao remover');

            router.push('/config');
            router.refresh();
        } catch (error) {
            console.error(error);
            alert('Erro ao remover');
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-8">
            <div className="max-w-2xl mx-auto">
                <div className="mb-8 flex justify-between items-start">
                    <div>
                        <Link
                            href="/config"
                            className="inline-flex items-center text-gray-500 hover:text-gray-900 mb-4 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Voltar para Configurações
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900">Editar Tipo de Evento</h1>
                    </div>
                    <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="Excluir"
                    >
                        {isDeleting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="bg-white shadow-sm ring-1 ring-gray-900/5 rounded-xl p-8">
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                Nome do Tipo de Evento
                            </label>
                            <input
                                type="text"
                                id="name"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                            />
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Salvando...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        Salvar Alterações
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
