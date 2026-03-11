import prisma from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, Settings } from 'lucide-react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { UserMenu } from '@/app/components/user-menu';

export const dynamic = 'force-dynamic';

export default async function ConfigPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect('/login');
    }
    const userId = session.user.id;

    const albumTypes = await prisma.albumType.findMany({
        where: { userId },
        orderBy: { name: 'asc' },
    });

    const eventTypes = await prisma.eventType.findMany({
        where: { userId, active: true },
        orderBy: { name: 'asc' },
    });

    const binderies = await prisma.bindery.findMany({
        where: { userId },
        include: {
            prices: {
                include: {
                    albumType: true
                }
            }
        },
        orderBy: { name: 'asc' },
    });

    return (
        <div className="min-h-screen bg-gray-50/50 p-8 font-sans">
            <div className="max-w-6xl mx-auto space-y-10">
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-8">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            className="p-2 -ml-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-all"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                                <Settings className="w-8 h-8 text-blue-600" />
                                Configurações
                            </h1>
                            <p className="text-gray-500 mt-1 text-lg">Gerencie os valores de venda e seus fornecedores.</p>
                        </div>
                    </div>
                    <UserMenu user={session.user} />
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Album Types Section */}
                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Tipos de Álbuns</h2>
                                <p className="text-sm text-gray-500">Tamanhos e preços de venda para o cliente final</p>
                            </div>
                            <Link
                                href="/config/album-types/new"
                                className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow transition-all focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                + Novo Tipo
                            </Link>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ring-1 ring-black/5">
                            <div className="divide-y divide-gray-100">
                                {albumTypes.map((type) => (
                                    <div
                                        key={type.id}
                                        className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="text-lg font-semibold text-gray-900 truncate">
                                                    {type.name}
                                                </h3>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${type.category === 'Foto Livro'
                                                    ? 'bg-purple-100 text-purple-800'
                                                    : 'bg-blue-100 text-blue-800'
                                                    }`}>
                                                    {type.category}
                                                </span>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${type.active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {type.active ? 'Ativo' : 'Inativo'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-6 text-sm text-gray-500">
                                                <div className="flex flex-col">
                                                    <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Base</span>
                                                    <span className="font-medium text-gray-700">R$ {type.salePriceBase.toFixed(2)}</span>
                                                </div>
                                                <div className="w-px h-8 bg-gray-200"></div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Extra</span>
                                                    <span className="font-medium text-gray-700">R$ {type.salePriceExtraPage.toFixed(2)}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="ml-4">
                                            <Link
                                                href={`/config/album-types/${type.id}`}
                                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-600 font-medium px-3 py-1.5 rounded-md hover:bg-blue-50 transition-all text-sm"
                                            >
                                                Editar
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                                {albumTypes.length === 0 && (
                                    <div className="p-8 text-center text-gray-500 bg-gray-50/50">
                                        Nenhum tipo de álbum cadastrado.
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Event Types Section */}
                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Tipos de Evento</h2>
                                <p className="text-sm text-gray-500">Categorias de eventos (Casamento, Aniversário, etc)</p>
                            </div>
                            <Link
                                href="/config/event-types/new"
                                className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow transition-all focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                + Novo Tipo
                            </Link>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ring-1 ring-black/5">
                            <div className="divide-y divide-gray-100">
                                {eventTypes.map((type) => (
                                    <div
                                        key={type.id}
                                        className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-lg font-semibold text-gray-900 truncate">
                                                    {type.name}
                                                </h3>
                                            </div>
                                        </div>
                                        <div className="ml-4">
                                            <Link
                                                href={`/config/event-types/${type.id}`}
                                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-600 font-medium px-3 py-1.5 rounded-md hover:bg-blue-50 transition-all text-sm"
                                            >
                                                Editar
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                                {eventTypes.length === 0 && (
                                    <div className="p-8 text-center text-gray-500 bg-gray-50/50">
                                        Nenhum tipo de evento cadastrado.
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Messages Section */}
                    <section className="col-span-1 lg:col-span-2 space-y-6">
                        <div className="bg-indigo-50 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-indigo-100">
                            <div>
                                <h2 className="text-xl font-bold text-indigo-900">Mensagens Padrão</h2>
                                <p className="text-indigo-700 mt-1">Personalize os textos de email e WhatsApp enviados aos clientes.</p>
                            </div>
                            <Link
                                href="/config/messages"
                                className="whitespace-nowrap inline-flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm hover:shadow transition-all"
                            >
                                Configurar Mensagens
                            </Link>
                        </div>
                    </section>

                    {/* Binderies Section */}

                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Encadernadoras</h2>
                                <p className="text-sm text-gray-500">Fornecedores e suas tabelas de custo</p>
                            </div>
                            <Link
                                href="/config/binderies/new"
                                className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow transition-all focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                + Nova
                            </Link>
                        </div>

                        <div className="grid gap-6">
                            {binderies.map((bindery) => (
                                <div
                                    key={bindery.id}
                                    className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow p-6 ring-1 ring-black/5 group relative"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">{bindery.name}</h3>
                                            {bindery.contactInfo && (
                                                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                                                    {bindery.contactInfo}
                                                </p>
                                            )}
                                        </div>
                                        <Link
                                            href={`/config/binderies/${bindery.id}`}
                                            className="text-sm font-medium text-gray-500 hover:text-blue-600 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors"
                                        >
                                            Editar
                                        </Link>
                                    </div>

                                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Custos Recentes</h4>
                                        <div className="space-y-2">
                                            {bindery.prices.slice(0, 3).map((price) => (
                                                <div key={price.id} className="flex justify-between items-center text-sm">
                                                    <span className="text-gray-600 font-medium">{price.albumType.name}</span>
                                                    <span className="text-gray-900">R$ {price.costBase.toFixed(2)}</span>
                                                </div>
                                            ))}
                                            {bindery.prices.length > 3 && (
                                                <div className="pt-2 text-xs text-center text-gray-400 font-medium border-t border-gray-200 mt-2">
                                                    + {bindery.prices.length - 3} outros tamanhos
                                                </div>
                                            )}
                                            {bindery.prices.length === 0 && (
                                                <div className="text-xs text-center text-gray-400 italic py-2">
                                                    Nenhum preço configurado
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {binderies.length === 0 && (
                                <div className="p-12 text-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/50">
                                    <p className="text-gray-500 font-medium">Nenhuma encadernadora cadastrada.</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
