import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { UserMenu } from '@/app/components/user-menu';
import { ApproveButton, RevokeButton } from './ApproveButton';
import { Users, Clock, CheckCircle2, UserX, Settings, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
    const session = await auth();

    // @ts-ignore
    if (session?.user?.role !== 'ADMIN') {
        redirect('/');
    }

    const allUsers = await prisma.user.findMany({
        where: { role: { not: 'ADMIN' } },
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: { albumProjects: true, clients: true }
            }
        }
    });

    const pending = allUsers.filter(u => !u.approved);
    const approved = allUsers.filter(u => u.approved);

    const stats = [
        { label: 'Total de Usuários', value: allUsers.length, icon: Users, color: 'var(--blue)', bg: 'var(--blue-light)' },
        { label: 'Pendentes', value: pending.length, icon: Clock, color: 'var(--yellow)', bg: 'var(--yellow-light)' },
        { label: 'Aprovados', value: approved.length, icon: CheckCircle2, color: 'var(--green)', bg: 'var(--green-light)' },
    ];

    const formatDate = (date: Date) =>
        date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

    const UserRow = ({ user, showApprove }: { user: typeof allUsers[0]; showApprove: boolean }) => (
        <div
            className="flex items-center justify-between p-5 rounded-2xl transition-all"
            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
        >
            <div className="flex items-center gap-4">
                {/* Avatar */}
                <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center font-display font-bold text-lg flex-shrink-0"
                    style={{ background: showApprove ? 'var(--yellow-light)' : 'var(--green-light)', color: showApprove ? 'var(--yellow)' : 'var(--green)' }}
                >
                    {(user.name || user.email).charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                            {user.name || 'Sem nome'}
                        </span>
                        {!showApprove && (
                            <span
                                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                                style={{ background: 'var(--green-light)', color: 'var(--green)' }}
                            >
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--green)' }} />
                                Ativo
                            </span>
                        )}
                        {showApprove && (
                            <span
                                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                                style={{ background: 'var(--yellow-light)', color: 'var(--yellow)' }}
                            >
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--yellow)' }} />
                                Pendente
                            </span>
                        )}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {user.email}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span>Cadastrado {formatDate(user.createdAt)}</span>
                        <span>·</span>
                        <span>{user._count.clients} cliente{user._count.clients !== 1 ? 's' : ''}</span>
                        <span>·</span>
                        <span>{user._count.albumProjects} projeto{user._count.albumProjects !== 1 ? 's' : ''}</span>
                    </div>
                </div>
            </div>

            <div className="flex-shrink-0">
                {showApprove
                    ? <ApproveButton userId={user.id} />
                    : <RevokeButton userId={user.id} />
                }
            </div>
        </div>
    );

    return (
        <main className="min-h-screen" style={{ background: 'var(--bg)' }}>
            {/* Header */}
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
                    <span className="font-display font-semibold text-lg hidden sm:block" style={{ color: 'var(--text-primary)' }}>
                        Pixel Flow
                    </span>
                    <span className="text-sm hidden sm:block" style={{ color: 'var(--text-muted)' }}>/</span>
                    <span className="text-sm font-medium hidden sm:flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                        <ShieldCheck size={14} />
                        Admin
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <Link
                        href="/config"
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <Settings size={16} />
                        <span className="hidden sm:inline">Configurações</span>
                    </Link>
                    {session.user && <UserMenu user={session.user} />}
                </div>
            </header>

            <div className="px-6 lg:px-10 py-8 max-w-4xl mx-auto">
                {/* Title */}
                <div className="mb-8 animate-fade-up">
                    <h1 className="font-display text-3xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                        Usuários
                    </h1>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Gerencie os cadastros e acessos da plataforma
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-8 stagger">
                    {stats.map(({ label, value, icon: Icon, color, bg }) => (
                        <div
                            key={label}
                            className="animate-fade-up p-4 rounded-2xl"
                            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                        >
                            <div
                                className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                                style={{ background: bg, color }}
                            >
                                <Icon size={18} />
                            </div>
                            <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>
                                {value}
                            </div>
                            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                {label}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pending */}
                <section className="mb-8 animate-fade-up">
                    <div className="flex items-center gap-2 mb-4">
                        <Clock size={16} style={{ color: 'var(--yellow)' }} />
                        <h2 className="font-display font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>
                            Aguardando Aprovação
                        </h2>
                        {pending.length > 0 && (
                            <span
                                className="text-xs font-bold px-2 py-0.5 rounded-full"
                                style={{ background: 'var(--yellow-light)', color: 'var(--yellow)' }}
                            >
                                {pending.length}
                            </span>
                        )}
                    </div>

                    {pending.length === 0 ? (
                        <div
                            className="py-12 rounded-2xl text-center"
                            style={{ border: '2px dashed var(--border)', background: 'var(--surface)' }}
                        >
                            <CheckCircle2 className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--green)' }} />
                            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                                Nenhum usuário pendente
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3 stagger">
                            {pending.map(user => (
                                <UserRow key={user.id} user={user} showApprove={true} />
                            ))}
                        </div>
                    )}
                </section>

                {/* Approved */}
                <section className="animate-fade-up">
                    <div className="flex items-center gap-2 mb-4">
                        <CheckCircle2 size={16} style={{ color: 'var(--green)' }} />
                        <h2 className="font-display font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>
                            Usuários Aprovados
                        </h2>
                        <span
                            className="text-xs font-bold px-2 py-0.5 rounded-full"
                            style={{ background: 'var(--green-light)', color: 'var(--green)' }}
                        >
                            {approved.length}
                        </span>
                    </div>

                    {approved.length === 0 ? (
                        <div
                            className="py-12 rounded-2xl text-center"
                            style={{ border: '2px dashed var(--border)', background: 'var(--surface)' }}
                        >
                            <UserX className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                                Nenhum usuário aprovado ainda
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3 stagger">
                            {approved.map(user => (
                                <UserRow key={user.id} user={user} showApprove={false} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
