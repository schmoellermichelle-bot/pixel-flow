'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { ArrowLeft, Save, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { AlbumType, Bindery, BinderyPrice } from '@prisma/client';

type PriceFormData = {
    id?: string;
    albumTypeId: string;
    albumTypeName: string;
    costBase: number;
    costExtraPage: number;
};

type BinderyFormData = {
    name: string;
    contactInfo: string;
    prices: PriceFormData[];
};

export default function EditBinderyPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<BinderyFormData>({
        defaultValues: {
            prices: []
        }
    });

    const { fields } = useFieldArray({
        control,
        name: 'prices',
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                // 1. Fetch Bindery Data
                const binderyRes = await fetch(`/api/binderies/${id}`);
                if (!binderyRes.ok) throw new Error('Binderies not found');
                const bindery: Bindery & { prices: (BinderyPrice & { albumType: AlbumType })[] } = await binderyRes.json();

                // 2. Fetch Album Types (to ensure we have rows for all active album types)
                const typesRes = await fetch('/api/album-types');
                const albumTypes: AlbumType[] = await typesRes.json();

                // 3. Merge Data
                setValue('name', bindery.name);
                setValue('contactInfo', bindery.contactInfo || '');

                const pricesForm: PriceFormData[] = albumTypes.map(type => {
                    // Find existing price for this album type
                    const existingPrice = bindery.prices.find(p => p.albumTypeId === type.id);

                    return {
                        id: existingPrice?.id,
                        albumTypeId: type.id,
                        albumTypeName: type.name,
                        costBase: existingPrice?.costBase || 0,
                        costExtraPage: existingPrice?.costExtraPage || 0,
                    };
                });

                setValue('prices', pricesForm);
                setIsLoading(false);
            } catch (err) {
                console.error(err);
                alert('Erro ao carregar dados.');
                router.push('/config');
            }
        };

        loadData();
    }, [id, router, setValue]);

    const onSubmit = async (data: BinderyFormData) => {
        try {
            const response = await fetch(`/api/binderies/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Falha ao atualizar');
            }

            alert('Encadernadora atualizada com sucesso!');
            router.refresh();
        } catch (error) {
            alert('Erro ao atualizar encadernadora.');
            console.error(error);
        }
    };

    const onDelete = async () => {
        if (!confirm('Tem certeza que deseja excluir esta encadernadora? Todos os custos associados serão perdidos.')) {
            return;
        }

        try {
            const response = await fetch(`/api/binderies/${id}`, {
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

    if (isLoading) return (
        <div className="flex justify-center items-center min-h-screen bg-gray-50">
            <div className="flex items-center gap-2">
                <Loader2 className="animate-spin text-blue-600" /> Carregando...
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50/50 p-8 font-sans">
            <div className="max-w-4xl mx-auto">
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
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Editar Encadernadora</h1>
                            <p className="text-gray-500 mt-1">Gerencie os custos de cada álbum para este fornecedor.</p>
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
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Nome da Encadernadora *
                                </label>
                                <input
                                    type="text"
                                    {...register('name', { required: 'Nome é obrigatório' })}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                />
                                {errors?.name && (
                                    <p className="mt-2 text-sm text-red-600">{errors.name.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Informações de Contato
                                </label>
                                <input
                                    type="text"
                                    placeholder="Site, telefone..."
                                    {...register('contactInfo')}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                                />
                            </div>
                        </div>

                        {/* Prices Table */}
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
                                Tabela de Custos
                                <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">Por Tipo de Álbum</span>
                            </h2>
                            <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50/80">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-1/3">Tipo de Álbum</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Custo Base (R$)</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Custo Lâmina Extra (R$)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                        {fields.map((field, index) => (
                                            <tr key={field.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {field.albumTypeName}
                                                    <input type="hidden" {...register(`prices.${index}.albumTypeId`)} />
                                                    <input type="hidden" {...register(`prices.${index}.id`)} />
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <div className="relative rounded-md shadow-sm max-w-[140px]">
                                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                            <span className="text-gray-500 sm:text-sm">R$</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            min="0"
                                                            {...register(`prices.${index}.costBase`)}
                                                            className="w-full rounded-md border-gray-300 pl-8 focus:border-blue-500 focus:ring-blue-500 py-1.5 text-sm"
                                                        />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <div className="relative rounded-md shadow-sm max-w-[140px]">
                                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                            <span className="text-gray-500 sm:text-sm">R$</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            min="0"
                                                            {...register(`prices.${index}.costExtraPage`)}
                                                            className="w-full rounded-md border-gray-300 pl-8 focus:border-blue-500 focus:ring-blue-500 py-1.5 text-sm"
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {fields.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-6 py-12 text-center text-gray-500 bg-gray-50/30">
                                                    Nenhum tipo de álbum cadastrado. Crie tipos de álbuns primeiro para definir preços.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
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
