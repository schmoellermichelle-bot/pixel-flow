'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { AlbumType } from '@prisma/client';

type ProjectFormData = {
    clientId: string;
    albumTypeId: string;
    name: string;
    isContracted: boolean;
};

function NewProjectForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const clientId = searchParams.get('clientId');

    const [albumTypes, setAlbumTypes] = useState<AlbumType[]>([]);
    const [isLoadingTypes, setIsLoadingTypes] = useState(true);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ProjectFormData>({
        defaultValues: {
            clientId: clientId || '',
            isContracted: false, // Default false para álbuns extras
        }
    });

    useEffect(() => {
        if (!clientId) {
            alert('Cliente não identificado.');
            router.push('/');
            return;
        }

        fetch('/api/album-types')
            .then((res) => res.json())
            .then((data) => {
                setAlbumTypes(data);
                setIsLoadingTypes(false);
            })
            .catch((err) => {
                console.error(err);
                setIsLoadingTypes(false);
            });
    }, [clientId, router]);

    const onSubmit = async (data: ProjectFormData) => {
        try {
            const response = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...data,
                    // Status default is handled by API/Schema
                }),
            });

            if (!response.ok) {
                throw new Error('Falha ao criar projeto');
            }

            router.push('/');
            router.refresh();
        } catch (error) {
            alert('Erro ao criar projeto.');
            console.error(error);
        }
    };

    if (!clientId) return null;

    return (
        <div className="bg-white rounded-lg shadow p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Novo Álbum para Cliente</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <input type="hidden" {...register('clientId')} />

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome do Projeto (Opcional)
                    </label>
                    <input
                        type="text"
                        placeholder="Ex: Réplica Sogra, Álbum Ensaio..."
                        {...register('name')}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tipo de Álbum *
                    </label>
                    {isLoadingTypes ? (
                        <div className="flex items-center gap-2 text-sm text-gray-500 p-2 border rounded-md">
                            <Loader2 className="w-4 h-4 animate-spin" /> Carregando tipos...
                        </div>
                    ) : (
                        <select
                            {...register('albumTypeId', { required: 'Campo obrigatório' })}
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        >
                            <option value="">Selecione um tipo...</option>
                            {albumTypes.map((type) => (
                                <option key={type.id} value={type.id}>
                                    {type.name}
                                </option>
                            ))}
                        </select>
                    )}
                    {errors.albumTypeId && (
                        <p className="mt-1 text-sm text-red-600">{errors.albumTypeId.message}</p>
                    )}
                </div>

                <div className="md:col-span-2">
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            {...register('isContracted')}
                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">Faz parte do contrato principal (já pago)?</span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                        Se marcado (SIM), o valor base será R$ 0,00 na receita deste projeto.
                        <br />
                        Se desmarcado (NÃO), o valor base do tipo de álbum será cobrado.
                    </p>
                </div>

                <div className="pt-4 flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        {isSubmitting ? 'Criando...' : 'Criar Álbum'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function NewProjectPage() {
    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-3xl mx-auto">
                <Link
                    href="/"
                    className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar para Dashboard
                </Link>
                <Suspense fallback={<div>Carregando...</div>}>
                    <NewProjectForm />
                </Suspense>
            </div>
        </div>
    );
}
