'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import Link from 'next/link';

type AlbumTypeFormData = {
    name: string;
    category: string;
    salePriceBase: number;
    salePriceExtraPage: number;
    active: boolean;
};

export default function EditAlbumTypePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<AlbumTypeFormData>();

    useEffect(() => {
        fetch(`/api/album-types/${id}`)
            .then((res) => {
                if (!res.ok) throw new Error('Not found');
                return res.json();
            })
            .then((data) => {
                setValue('name', data.name);
                setValue('category', data.category);
                setValue('salePriceBase', data.salePriceBase);
                setValue('salePriceExtraPage', data.salePriceExtraPage);
                setValue('active', data.active);
                setIsLoading(false);
            })
            .catch((err) => {
                console.error(err);
                alert('Erro ao carregar dados.');
                router.push('/config');
            });
    }, [id, router, setValue]);

    const onSubmit = async (data: AlbumTypeFormData) => {
        try {
            const response = await fetch(`/api/album-types/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Falha ao atualizar');
            }

            router.push('/config');
            router.refresh();
        } catch (error) {
            alert('Erro ao atualizar tipo de álbum.');
            console.error(error);
        }
    };

    const onDelete = async () => {
        if (!confirm('Tem certeza que deseja excluir este tipo de álbum? Isso pode afetar projetos existentes.')) {
            return;
        }

        try {
            const response = await fetch(`/api/album-types/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Falha ao excluir');
            }

            router.push('/config');
            router.refresh();
        } catch (error: any) {
            alert(`Erro ao excluir: ${error.message}`);
            console.error(error);
        }
    };

    if (isLoading) return <div className="p-8">Carregando...</div>;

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
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Editar Tipo de Álbum</h1>
                            <p className="text-gray-500 mt-1">Atualize valores e configurações deste tamanho.</p>
                        </div>
                        <button
                            onClick={onDelete}
                            type="button"
                            className="bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300 p-2.5 rounded-lg transition-all shadow-sm group"
                            title="Excluir"
                        >
                            <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ring-1 ring-black/5 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Nome do Álbum
                                </label>
                                <input
                                    type="text"
                                    {...register('name', { required: 'Nome é obrigatório' })}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                    placeholder="Ex: 30x30, 25x25..."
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
                                    Categoria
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
                                        {...register('salePriceBase')}
                                        className="w-full rounded-lg border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                        placeholder="0.00"
                                    />
                                </div>
                                <p className="mt-1 text-xs text-gray-500">Valor cobrado do cliente pelo álbum.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Preço Lâmina Extra
                                </label>
                                <div className="relative rounded-md shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <span className="text-gray-500 sm:text-sm">R$</span>
                                    </div>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        {...register('salePriceExtraPage')}
                                        className="w-full rounded-lg border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                        placeholder="0.00"
                                    />
                                </div>
                                <p className="mt-1 text-xs text-gray-500">Valor por página adicional.</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    {...register('active')}
                                    className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <div>
                                    <span className="block text-sm font-medium text-gray-900">Ativo para novos projetos</span>
                                    <span className="block text-xs text-gray-500">Se desmarcado, não aparecerá na criação de novos álbuns.</span>
                                </div>
                            </label>
                        </div>

                        <div className="pt-6 border-t border-gray-100 flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg flex items-center gap-2 transition-all disabled:opacity-50 font-medium shadow-sm hover:shadow active:scale-95 transform"
                            >
                                <Save className="w-5 h-5" />
                                {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
