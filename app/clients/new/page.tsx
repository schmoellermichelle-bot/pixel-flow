'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form'; // Import useWatch
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { AlbumType, EventType } from '@prisma/client'; // Import EventType

// Define types locally if needed, or import from Prisma
type ClientFormData = {
    name: string;
    secondaryName: string;
    eventTypeId: string; // Changed from eventType string
    eventDate: string;
    email: string;
    phone: string;
    contractAlbumTypeId: string;
    isAlbumContracted: boolean;
    historicalContractValue: number; // Added field
};

export default function NewClientPage() {
    const router = useRouter();
    const [albumTypes, setAlbumTypes] = useState<AlbumType[]>([]);
    const [eventTypes, setEventTypes] = useState<EventType[]>([]); // State for EventTypes
    const [isLoading, setIsLoading] = useState(true);

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm<ClientFormData>({
        defaultValues: {
            isAlbumContracted: true
        }
    });

    // Watch eventDate to calculate if it's old
    const eventDate = useWatch({ control, name: 'eventDate' });
    const [isOldEvent, setIsOldEvent] = useState(false);

    useEffect(() => {
        if (eventDate) {
            const date = new Date(eventDate);
            const twoYearsAgo = new Date();
            twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);

            if (date < twoYearsAgo) {
                setIsOldEvent(true);
            } else {
                setIsOldEvent(false);
            }
        }
    }, [eventDate]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [albumRes, eventRes] = await Promise.all([
                    fetch('/api/album-types'),
                    fetch('/api/config/event-types'), // Fetch event types
                ]);

                if (albumRes.ok) {
                    const data = await albumRes.json();
                    setAlbumTypes(data);
                }
                if (eventRes.ok) {
                    const data = await eventRes.json();
                    setEventTypes(data);
                }
            } catch (error) {
                console.error('Erro ao buscar dados:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const onSubmit = async (data: ClientFormData) => {
        try {
            // Clean up optional fields
            const payload = {
                ...data,
                secondaryName: data.secondaryName || undefined,
                email: data.email || undefined,
                phone: data.phone || undefined,
                // Only send historical value if it's an old event
                historicalContractValue: isOldEvent && data.historicalContractValue ? Number(data.historicalContractValue) : undefined
            };

            const response = await fetch('/api/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error('Falha ao criar cliente');
            }

            router.push('/');
            router.refresh();
        } catch (error) {
            alert('Erro ao criar cliente.');
            console.error(error);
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
        <div className="min-h-screen bg-gray-50/50 p-8 font-sans">
            <div className="max-w-3xl mx-auto">
                <div className="mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Voltar para Dashboard
                    </Link>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Novo Projeto</h1>
                    <p className="text-gray-500 mt-1">Cadastre um novo cliente e inicie um projeto de álbum.</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ring-1 ring-black/5 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

                        <section>
                            <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2 mb-6">
                                Dados do Evento e Cliente
                            </h2>
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nome do Cliente *
                                        </label>
                                        <input
                                            type="text"
                                            {...register('name', { required: 'Campo obrigatório' })}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                                            placeholder="Ex: João Silva"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nome Adicional (Opcional)
                                        </label>
                                        <input
                                            type="text"
                                            {...register('secondaryName')}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                                            placeholder="Ex: Maria Souza (Cônjuge)"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Tipo de Evento *
                                        </label>
                                        <select
                                            {...register('eventTypeId', { required: 'Selecione um tipo' })}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                                        >
                                            <option value="">Selecione...</option>
                                            {eventTypes.map((type) => (
                                                <option key={type.id} value={type.id}>
                                                    {type.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.eventTypeId && (
                                            <p className="mt-1 text-sm text-red-600">{errors.eventTypeId.message}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Data do Evento *
                                        </label>
                                        <input
                                            type="date"
                                            {...register('eventDate', { required: 'Data obrigatória' })}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                                        />
                                        {errors.eventDate && (
                                            <p className="mt-1 text-sm text-red-600">{errors.eventDate.message}</p>
                                        )}
                                    </div>

                                    {/* Conditional Input for Old Events */}
                                    {isOldEvent && (
                                        <div className="md:col-span-2 bg-yellow-50 p-4 rounded-lg border border-yellow-200 animate-in fade-in slide-in-from-top-2">
                                            <label className="block text-sm font-medium text-yellow-800 mb-1">
                                                Valor do Contrato na Época (R$)
                                            </label>
                                            <p className="text-xs text-yellow-600 mb-2">
                                                Este evento ocorreu há mais de 2 anos. Informe o valor original do contrato para referência.
                                            </p>
                                            <div className="relative rounded-md shadow-sm max-w-xs">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                    <span className="text-gray-500 sm:text-sm">R$</span>
                                                </div>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    {...register('historicalContractValue')}
                                                    className="w-full rounded-md border-yellow-300 pl-10 focus:border-yellow-500 focus:ring-yellow-500 p-2"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email (Opcional)
                                        </label>
                                        <input
                                            type="email"
                                            {...register('email')}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                                            placeholder="cliente@email.com"
                                        />
                                        {errors.email && (
                                            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            WhatsApp (Opcional)
                                        </label>
                                        <input
                                            type="tel"
                                            {...register('phone')}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                                            placeholder="(00) 00000-0000"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2 mb-6">
                                Dados do Projeto Inicial
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Tipo de Álbum Contratado *
                                    </label>
                                    <select
                                        {...register('contractAlbumTypeId', { required: 'Selecione um tipo' })}
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                                    >
                                        <option value="">Selecione...</option>
                                        {albumTypes.map((type) => (
                                            <option key={type.id} value={type.id}>
                                                {type.name} ({type.category}) - Base: R$ {type.salePriceBase.toFixed(2)}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.contractAlbumTypeId && (
                                        <p className="mt-1 text-sm text-red-600">{errors.contractAlbumTypeId.message}</p>
                                    )}
                                </div>
                            </div>
                        </section>

                        <div className="pt-6 border-t border-gray-100 flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg flex items-center gap-2 transition-all disabled:opacity-50 font-medium shadow-sm hover:shadow active:scale-95 transform"
                            >
                                <Save className="w-5 h-5" />
                                {isSubmitting ? 'Salvando...' : 'Criar Projeto'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
