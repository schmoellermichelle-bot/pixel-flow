'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

type AlbumTypeFormData = {
    name: string;
    category: string;
    salePriceBase: number;
    salePriceExtraPage: number;
};

export default function NewAlbumTypePage() {
    const router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<AlbumTypeFormData>();

    const onSubmit = async (data: AlbumTypeFormData) => {
        try {
            const response = await fetch('/api/album-types', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Falha ao criar tipo de álbum');
            }

            router.push('/config');
            router.refresh();
        } catch (error) {
            alert('Erro ao criar tipo de álbum.');
            console.error(error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50 p-8 font-sans">
            <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                    <Link
                        href="/config"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Voltar para Configurações
                    </Link>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Novo Tipo de Álbum</h1>
                    <p className="text-gray-500 mt-1">Crie um novo tamanho ou modelo de álbum para venda.</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ring-1 ring-black/5 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Nome do Álbum *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ex: 30x30, 25x25, 20x20..."
                                    {...register('name', { required: 'Nome é obrigatório' })}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                />
                                {errors.name && (
                                    <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                                        <span className="w-1 h-1 bg-red-600 rounded-full inline-block"></span>
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Categoria *
                                </label>
                                <select
                                    {...register('category', { required: 'Categoria é obrigatória' })}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 text-base bg-white"
                                >
                                    <option value="Laminado">Laminado</option>
                                    <option value="Foto Livro">Foto Livro</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Preço Base de Venda
                                </label>
                                <div className="relative rounded-md shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <span className="text-gray-500 sm:text-sm">R$</span>
                                    </div>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        {...register('salePriceBase')}
                                        className="w-full rounded-lg border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Preço Lâmina Extra Venda
                                </label>
                                <div className="relative rounded-md shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <span className="text-gray-500 sm:text-sm">R$</span>
                                    </div>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        {...register('salePriceExtraPage')}
                                        className="w-full rounded-lg border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-100 flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg flex items-center gap-2 transition-all disabled:opacity-50 font-medium shadow-sm hover:shadow active:scale-95 transform"
                            >
                                <Save className="w-5 h-5" />
                                {isSubmitting ? 'Salvando...' : 'Salvar Tipo de Álbum'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
