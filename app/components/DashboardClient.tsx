'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Settings, Plus, LayoutGrid, List, Palette, CheckCircle, CreditCard, BookOpen, AlertTriangle, TrendingUp } from 'lucide-react';
import { ProjectCard } from '@/components/ProjectCard';
import { AlbumProject, Client, AlbumType } from '@prisma/client';
import { UserMenu } from '@/app/components/user-menu';

type ProjectWithClient = AlbumProject & {
    client: Client;
    albumType: AlbumType;
};

interface DashboardClientProps {
    projects: ProjectWithClient[];
    user: { name?: string | null; email?: string | null };
}

const statConfig = [
    {
        key: 'DESIGN',
        label: 'Em Design',
        icon: Palette,
        color: 'var(--blue)',
        bgColor: 'var(--blue-light)',
        borderColor: '#BFCFF5',
    },
    {
        key: 'WAITING_APPROVAL',
        label: 'Aprovação',
        icon: CheckCircle,
        color: 'var(--yellow)',
        bgColor: 'var(--yellow-light)',
        borderColor: '#F5D9A0',
    },
    {
        key: 'WAITING_PAYMENT',
        label: 'Pagamento',
        icon: CreditCard,
        color: '#C06B2A',
        bgColor: '#FEF0E6',
        borderColor: '#F5C9A0',
    },
    {
        key: 'BINDING',
        label: 'Encadernação',
        icon: BookOpen,
        color: 'var(--purple)',
        bgColor: 'var(--purple-light)',
        borderColor: '#C9B8F0',
    },
    {
        key: 'OVERDUE',
        label: 'Antigos',
        icon: AlertTriangle,
        color: 'var(--red)',
        bgColor: 'var(--red-light)',
        borderColor: '#F5B8B0',
    },
];

export function DashboardClient({ projects, user }: DashboardClientProps) {
    const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
    const [showOverdue, setShowOverdue] = useState(false);

    const now = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(now.getFullYear() - 1);

    const counts: Record<string, number> = { DESIGN: 0, WAITING_APPROVAL: 0, WAITING_PAYMENT: 0, BINDING: 0, OVERDUE: 0 };

    projects.forEach((p) => {
        if (p.status in counts && p.status !== 'OVERDUE') counts[p.status]++;
        const eventDate = new Date(p.client.eventDate);
        if (p.status !== 'DELIVERED' && p.status !== 'CANCELLED' && eventDate < oneYearAgo) {
            counts.OVERDUE++;
        }
    });

    const filteredProjects = projects.filter((p) => {
        if (showOverdue) {
            const eventDate = new Date(p.client.eventDate);
            return p.status !== 'DELIVERED' && p.status !== 'CANCELLED' && eventDate < oneYearAgo;
        }
        if (selectedStatus === 'ALL') return true;
        if (selectedStatus) return p.status === selectedStatus;
        return false;
    });

    const handleStatusClick = (key: string) => {
        if (key === 'OVERDUE') {
            setSelectedStatus(null);
            setShowOverdue(s => !s);
        } else {
            setShowOverdue(false);
            setSelectedStatus(s => s === key ? null : key);
        }
    };

    const isActive = (key: string) =>
        key === 'OVERDUE' ? showOverdue : selectedStatus === key;

    const firstName = user.name?.split(' ')[0] || 'Fotógrafo';
    const totalActive = projects.filter(p => p.status !== 'DELIVERED' && p.status !== 'CANCELLED').length;

    return (
        <main className="min-h-screen" style={{ background: 'var(--bg)' }}>
            {/* Top bar */}
            <header
                className="sticky top-0 z-30 px-6 lg:px-10 py-4 flex items-center justify-between"
                style={{
                    background: 'rgba(247,245,242,0.85)',
                    backdropFilter: 'blur(12px)',
                    borderBottom: '1px solid var(--border)',
                }}
            >
                <div className="flex items-center gap-3">
                    <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-sm"
                        style={{ background: 'var(--text-primary)', color: 'var(--bg)' }}
                    >
                        PF
                    </div>
                    <span
                        className="font-display font-semibold text-lg hidden sm:block"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        Pixel Flow
                    </span>
                </div>

                {user.email !== 'admin@pixel.com' && (
                    <div className="flex items-center gap-2">
                        <Link
                            href="/config"
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                            style={{ color: 'var(--text-secondary)', background: 'transparent' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                            <Settings size={16} />
                            <span className="hidden sm:inline">Configurações</span>
                        </Link>
                        <UserMenu user={user} />
                        <Link
                            href="/clients/new"
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                            style={{
                                background: 'var(--text-primary)',
                                color: 'var(--bg)',
                            }}
                        >
                            <Plus size={16} />
                            <span className="hidden sm:inline">Novo Projeto</span>
                        </Link>
                    </div>
                )}
                {user.email === 'admin@pixel.com' && <UserMenu user={user} />}
            </header>

            <div className="px-6 lg:px-10 py-8 max-w-7xl mx-auto">
                {/* Welcome */}
                <div className="mb-8 animate-fade-up">
                    <h1
                        className="font-display text-3xl font-semibold mb-1"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        Olá, {firstName}
                    </h1>
                    <p style={{ color: 'var(--text-muted)' }}>
                        {totalActive > 0
                            ? `Você tem ${totalActive} projeto${totalActive > 1 ? 's' : ''} em andamento`
                            : 'Nenhum projeto ativo no momento'}
                    </p>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8 stagger">
                    {statConfig.map(({ key, label, icon: Icon, color, bgColor, borderColor }) => {
                        const active = isActive(key);
                        const count = counts[key];
                        return (
                            <button
                                key={key}
                                onClick={() => handleStatusClick(key)}
                                className="animate-fade-up text-left p-4 rounded-2xl transition-all card-hover"
                                style={{
                                    background: active ? bgColor : 'var(--surface)',
                                    border: `1.5px solid ${active ? borderColor : 'var(--border)'}`,
                                    boxShadow: active ? `0 0 0 3px ${borderColor}40` : 'none',
                                }}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div
                                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                                        style={{
                                            background: active ? color : 'var(--surface-2)',
                                            color: active ? 'white' : 'var(--text-muted)',
                                        }}
                                    >
                                        <Icon size={18} />
                                    </div>
                                    {key === 'OVERDUE' && count > 0 && (
                                        <span
                                            className="w-2 h-2 rounded-full mt-1"
                                            style={{ background: 'var(--red)' }}
                                        />
                                    )}
                                </div>
                                <div
                                    className="text-2xl font-bold mb-0.5"
                                    style={{ color: active ? color : 'var(--text-primary)' }}
                                >
                                    {count}
                                </div>
                                <div
                                    className="text-xs font-medium"
                                    style={{ color: active ? color : 'var(--text-muted)' }}
                                >
                                    {label}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Toolbar */}
                <div className="flex items-center justify-between mb-5">
                    <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        {selectedStatus === 'ALL' || (!selectedStatus && !showOverdue)
                            ? selectedStatus === 'ALL' ? `${projects.length} projetos` : ''
                            : `${filteredProjects.length} projeto${filteredProjects.length !== 1 ? 's' : ''}`}
                    </div>
                    <button
                        onClick={() => { setSelectedStatus('ALL'); setShowOverdue(false); }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                        style={{
                            background: selectedStatus === 'ALL' ? 'var(--surface-2)' : 'transparent',
                            color: selectedStatus === 'ALL' ? 'var(--text-primary)' : 'var(--text-muted)',
                        }}
                    >
                        <List className="w-4 h-4" />
                        Ver todos
                    </button>
                </div>

                {/* Project list or empty */}
                {!selectedStatus && !showOverdue ? (
                    <div
                        className="py-24 rounded-2xl text-center animate-fade-in"
                        style={{ border: '2px dashed var(--border)', background: 'var(--surface)' }}
                    >
                        <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                            style={{ background: 'var(--surface-2)' }}
                        >
                            <TrendingUp className="w-7 h-7" style={{ color: 'var(--text-muted)' }} />
                        </div>
                        <h3
                            className="font-display text-xl font-semibold mb-2"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            Selecione um status
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                            Clique nos cards acima para ver os projetos correspondentes
                        </p>
                    </div>
                ) : filteredProjects.length === 0 ? (
                    <div
                        className="py-20 rounded-2xl text-center animate-fade-in"
                        style={{ border: '2px dashed var(--border)', background: 'var(--surface)' }}
                    >
                        <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                            Nenhum projeto aqui
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                            Não há projetos com o status selecionado.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
                        {filteredProjects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                id={project.id}
                                clientName={project.client.name}
                                secondaryName={project.client.secondaryName || undefined}
                                albumType={project.albumType.name}
                                eventDate={project.client.eventDate.toISOString()}
                                status={project.status}
                            />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
