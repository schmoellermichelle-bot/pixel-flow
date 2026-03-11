'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

type BinderyFormData = {
    name: string;
    contactInfo: string;
};

export default function NewBinderyPage() {
    const router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<BinderyFormData>();

    const onSubmit = async (data: BinderyFormData) => {
        try {
            const response = await fetch('/api/binderies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Falha ao criar encadernadora');
            }

            const newBindery = await response.json();
            // Redirect to edit page to fill in prices immediately
            router.push(`/config/binderies/${newBindery.id}`);
            router.refresh();
        } catch (error) {
            alert('Erro ao criar encadernadora.');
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
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Nova Encadernadora</h1>
                    <p className="text-gray-500 mt-1">Cadastre um novo fornecedor para gerenciar seus custos.</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ring-1 ring-black/5 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Nome da Encadernadora *
                            </label>
                            <input
                                type="text"
                                placeholder="Ex: Viacolor, Dreambooks..."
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
                                Informações de Contato / Site
                            </label>
                            <textarea
                                rows={3}
                                placeholder="Ex: site.com.br, (11) 99999-9999..."
                                {...register('contactInfo')}
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 text-base"
                            />
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-700 border border-blue-100 flex items-start gap-3">
                            <span className="text-xl">ℹ️</span>
                            <span className="leading-relaxed">
                                Após salvar o nome, você será redirecionado para preencher a <strong>tabela de custos</strong> específica para cada tipo de álbum.
                            </span>
                        </div>

                        <div className="pt-6 border-t border-gray-100 flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg flex items-center gap-2 transition-all disabled:opacity-50 font-medium shadow-sm hover:shadow active:scale-95 transform"
                            >
                                <Save className="w-5 h-5" />
                                {isSubmitting ? 'Salvando...' : 'Salvar e Continuar'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
