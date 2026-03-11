import prisma from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, Settings, BookOpen, Calendar, MessageSquare, Package } from 'lucide-react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { UserMenu } from '@/app/components/user-menu';

export const dynamic = 'force-dynamic';

export default async function ConfigPage() {
    const session = await auth();
    if (!session?.user?.id) redirect('/login');
    const userId = session.user.id;

    const albumTypes = await prisma.albumType.findMany({ where: { userId }, orderBy: { name: 'asc' } });
    const eventTypes = await prisma.eventType.findMany({ where: { userId, active: true }, orderBy: { name: 'asc' } });
    const binderies = await prisma.bindery.findMany({
        where: { userId },
        include: { prices: { include: { albumType: true } } },
        orderBy: { name: 'asc' },
    });

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
            {/* Top nav */}
            <div
                className="sticky top-0 z-20 px-6 lg:px-10 py-4 flex items-center justify-between"
                style={{
                    background: 'rgba(247,245,242,0.85)',
                    backdropFilter: 'blur(12px)',
                    borderBottom: '1px solid var(--border)',
                }}
            >
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-sm font-medium transition-colors"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    <ArrowLeft className="w-4 h-4" />
                    Dashboard
                </Link>
                <UserMenu user={session.user} />
            </div>

            <div className="max-w-6xl mx-auto px-6 lg:px-10 py-10 space-y-10">
                {/* Header */}
                <div className="animate-fade-up">
                    <div className="flex items-center gap-3 mb-1">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ background: 'var(--accent-light)', color: 'var(--accent-dark)' }}
                        >
                            <Settings className="w-5 h-5" />
                        </div>
                        <h1
                            className="font-display text-3xl font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            Configurações
                        </h1>
                    </div>
                    <p style={{ color: 'var(--text-muted)', paddingLeft: '52px', fontSize: '14px' }}>
                        Gerencie seus tipos de álbum, eventos, mensagens e encadernadoras
                    </p>
                </div>

                {/* Messages banner */}
                <div
                    className="rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    style={{ background: 'var(--text-primary)', border: '1.5px solid var(--text-primary)' }}
                >
                    <div className="flex items-start gap-4">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{ background: 'rgba(201,169,110,0.2)', color: 'var(--accent)' }}
                        >
                            <MessageSquare className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="font-semibold mb-0.5" style={{ color: 'white' }}>
                                Mensagens Padrão
                            </h2>
                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                                Personalize os textos de email e WhatsApp enviados aos clientes
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/config/messages"
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all"
                        style={{ background: 'var(--accent)', color: 'var(--text-primary)' }}
                    >
                        Configurar Mensagens
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Album Types */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <BookOpen className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                                <div>
                                    <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Tipos de Álbum</h2>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Tamanhos e preços de venda</p>
                                </div>
                            </div>
                            <Link
                                href="/config/album-types/new"
                                className="text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text-secondary)' }}
                            >
                                + Novo
                            </Link>
                        </div>

                        <div
                            className="rounded-2xl overflow-hidden"
                            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                        >
                            {albumTypes.length === 0 ? (
                                <div className="p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                    Nenhum tipo de álbum cadastrado
                                </div>
                            ) : albumTypes.map((type, i) => (
                                <div
                                    key={type.id}
                                    className="p-4 flex items-center justify-between group transition-colors"
                                    style={{
                                        borderTop: i > 0 ? '1px solid var(--border)' : 'none',
                                    }}
                                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                                                {type.name}
                                            </h3>
                                            <span
                                                className="text-xs px-2 py-0.5 rounded-full font-medium"
                                                style={{
                                                    background: type.category === 'Foto Livro' ? 'var(--purple-light)' : 'var(--blue-light)',
                                                    color: type.category === 'Foto Livro' ? 'var(--purple)' : 'var(--blue)',
                                                }}
                                            >
                                                {type.category}
                                            </span>
                                            <span
                                                className="text-xs px-2 py-0.5 rounded-full font-medium"
                                                style={{
                                                    background: type.active ? 'var(--green-light)' : 'var(--surface-2)',
                                                    color: type.active ? 'var(--green)' : 'var(--text-muted)',
                                                }}
                                            >
                                                {type.active ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </div>
                                        <div className="flex gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                                            <span>Base: <strong style={{ color: 'var(--text-secondary)' }}>R$ {type.salePriceBase.toFixed(2)}</strong></span>
                                            <span>Extra: <strong style={{ color: 'var(--text-secondary)' }}>R$ {type.salePriceExtraPage.toFixed(2)}</strong></span>
                                        </div>
                                    </div>
                                    <Link
                                        href={`/config/album-types/${type.id}`}
                                        className="opacity-0 group-hover:opacity-100 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                                        style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}
                                    >
                                        Editar
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Event Types */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <Calendar className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                                <div>
                                    <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Tipos de Evento</h2>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Casamento, Aniversário, etc.</p>
                                </div>
                            </div>
                            <Link
                                href="/config/event-types/new"
                                className="text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text-secondary)' }}
                            >
                                + Novo
                            </Link>
                        </div>

                        <div
                            className="rounded-2xl overflow-hidden"
                            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                        >
                            {eventTypes.length === 0 ? (
                                <div className="p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                    Nenhum tipo de evento cadastrado
                                </div>
                            ) : eventTypes.map((type, i) => (
                                <div
                                    key={type.id}
                                    className="p-4 flex items-center justify-between group transition-colors"
                                    style={{ borderTop: i > 0 ? '1px solid var(--border)' : 'none' }}
                                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                                >
                                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                                        {type.name}
                                    </h3>
                                    <Link
                                        href={`/config/event-types/${type.id}`}
                                        className="opacity-0 group-hover:opacity-100 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                                        style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}
                                    >
                                        Editar
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Binderies — full width */}
                    <section className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <Package className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                                <div>
                                    <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Encadernadoras</h2>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Fornecedores e tabelas de custo</p>
                                </div>
                            </div>
                            <Link
                                href="/config/binderies/new"
                                className="text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text-secondary)' }}
                            >
                                + Nova
                            </Link>
                        </div>

                        {binderies.length === 0 ? (
                            <div
                                className="p-12 text-center rounded-2xl"
                                style={{ border: '2px dashed var(--border)' }}
                            >
                                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Nenhuma encadernadora cadastrada.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {binderies.map((bindery) => (
                                    <div
                                        key={bindery.id}
                                        className="rounded-2xl p-5 card-hover"
                                        style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                                                    {bindery.name}
                                                </h3>
                                                {bindery.contactInfo && (
                                                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                                        {bindery.contactInfo}
                                                    </p>
                                                )}
                                            </div>
                                            <Link
                                                href={`/config/binderies/${bindery.id}`}
                                                className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors"
                                                style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}
                                            >
                                                Editar
                                            </Link>
                                        </div>

                                        <div
                                            className="rounded-xl p-3 space-y-1.5"
                                            style={{ background: 'var(--surface-2)' }}
                                        >
                                            <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                                                Custos
                                            </p>
                                            {bindery.prices.slice(0, 3).map((price) => (
                                                <div key={price.id} className="flex justify-between text-xs">
                                                    <span style={{ color: 'var(--text-secondary)' }}>{price.albumType.name}</span>
                                                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                                                        R$ {price.costBase.toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                            {bindery.prices.length > 3 && (
                                                <p className="text-xs text-center pt-1" style={{ color: 'var(--text-muted)' }}>
                                                    + {bindery.prices.length - 3} outros
                                                </p>
                                            )}
                                            {bindery.prices.length === 0 && (
                                                <p className="text-xs text-center py-1" style={{ color: 'var(--text-muted)' }}>
                                                    Nenhum preço configurado
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
