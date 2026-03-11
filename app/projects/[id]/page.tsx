import prisma from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Circle, DollarSign, FileText, Wallet, Plus, TrendingUp, TrendingDown } from 'lucide-react';
import { ProjectActions } from './ProjectActions';
import { ReadjustmentAlert } from './ReadjustmentAlert';
import { ProjectFiles } from './ProjectFiles';
import { StatusBadge } from '@/components/StatusBadge';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ProjectDetailsPage({ params }: PageProps) {
    const session = await auth();
    if (!session?.user?.id) redirect('/login');

    const { id } = await params;

    const project = await prisma.albumProject.findFirst({
        where: { id, userId: session.user.id },
        include: {
            client: true,
            albumType: true,
            selectedBindery: { include: { prices: true } },
            files: { orderBy: { createdAt: 'desc' } }
        },
    });

    if (!project) return <div>Projeto não encontrado</div>;

    const eventDate = new Date(project.client.eventDate);
    const albumType = project.albumType;

    const revenueBase = project.isContracted ? 0 : albumType.salePriceBase;
    const revenueExtras = project.extraPages * albumType.salePriceExtraPage;
    const revenueOthers = project.extrasCost;
    const revenueReadjustment = project.readjustmentValue || 0;
    const revenueTotal = revenueBase + revenueExtras + revenueOthers + revenueReadjustment;

    let costBase = 0, costExtras = 0;
    if (project.selectedBindery) {
        const priceTable = project.selectedBindery.prices.find(p => p.albumTypeId === albumType.id);
        if (priceTable) {
            costBase = priceTable.costBase;
            costExtras = project.extraPages * priceTable.costExtraPage;
        }
    }
    const costTotal = costBase + costExtras;
    const profit = revenueTotal - costTotal;

    const formatMoney = (val: number) =>
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    const steps = [
        { key: 'CONTRACTED', label: 'Contratado' },
        { key: 'DESIGN', label: 'Design' },
        { key: 'WAITING_APPROVAL', label: 'Aprovação' },
        { key: 'APPROVED', label: 'Aprovado' },
        { key: 'WAITING_PAYMENT', label: 'Pagamento' },
        { key: 'BINDING', label: 'Encadernação' },
        { key: 'DELIVERED', label: 'Entregue' },
    ];
    if (project.status === 'CANCELLED') steps.push({ key: 'CANCELLED', label: 'Cancelado' });

    const currentStepIndex = steps.findIndex(s => s.key === project.status);
    const templates = await prisma.messageTemplate.findMany();
    const getTemplate = (type: string) => {
        const found = templates.find(t => t.type === type);
        return found ? { subject: found.subject, content: found.content } : null;
    };
    const approvalTemplates = { whatsapp: getTemplate('APPROVAL_WHATSAPP'), email: getTemplate('APPROVAL_EMAIL') };
    const deliveryTemplates = { whatsapp: getTemplate('DELIVERY_WHATSAPP'), email: getTemplate('DELIVERY_EMAIL') };

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
            {/* Top nav */}
            <div
                className="sticky top-0 z-20 px-6 lg:px-10 py-4"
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
                    Voltar ao Dashboard
                </Link>
            </div>

            <div className="max-w-5xl mx-auto px-6 lg:px-10 py-8 space-y-6">
                {/* Alerta de Reajuste */}
                <ReadjustmentAlert
                    projectId={project.id}
                    eventDate={eventDate}
                    currentReadjustmentValue={project.readjustmentValue}
                />

                {/* Header card */}
                <div
                    className="rounded-2xl p-6 animate-fade-up"
                    style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <StatusBadge status={project.status} size="md" />
                                <span
                                    className="text-xs font-semibold px-2.5 py-1 rounded-lg uppercase tracking-wider"
                                    style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}
                                >
                                    {albumType.name}
                                </span>
                                {project.isContracted && (
                                    <span
                                        className="text-xs font-medium px-2.5 py-1 rounded-lg"
                                        style={{ background: 'var(--accent-light)', color: 'var(--accent-dark)' }}
                                    >
                                        Incluso no contrato
                                    </span>
                                )}
                            </div>
                            <h1
                                className="font-display text-3xl font-semibold leading-tight"
                                style={{ color: 'var(--text-primary)' }}
                            >
                                {project.client.name}
                                {project.client.secondaryName && (
                                    <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                                        {' '}& {project.client.secondaryName}
                                    </span>
                                )}
                            </h1>
                            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                                Evento em {eventDate.toLocaleDateString('pt-BR', { dateStyle: 'long' })}
                            </p>
                        </div>
                        <Link
                            href={`/projects/new?clientId=${project.clientId}`}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap"
                            style={{
                                background: 'var(--surface-2)',
                                color: 'var(--text-secondary)',
                                border: '1.5px solid var(--border)',
                            }}
                        >
                            <Plus className="w-4 h-4" />
                            Álbum Extra
                        </Link>
                    </div>
                </div>

                {/* Progress stepper */}
                <div
                    className="rounded-2xl p-6 overflow-x-auto"
                    style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                >
                    <h2
                        className="text-sm font-semibold uppercase tracking-wider mb-5"
                        style={{ color: 'var(--text-muted)' }}
                    >
                        Progresso do Projeto
                    </h2>
                    <div className="flex items-center min-w-max">
                        {steps.map((step, index) => {
                            const isCompleted = index < currentStepIndex;
                            const isCurrent = index === currentStepIndex;
                            return (
                                <div key={step.key} className="flex items-center">
                                    <div className="flex flex-col items-center">
                                        <div
                                            className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                                            style={{
                                                background: isCompleted || isCurrent ? 'var(--accent)' : 'var(--surface-2)',
                                                border: isCurrent ? '2px solid var(--accent)' : '2px solid transparent',
                                                color: isCompleted || isCurrent ? 'white' : 'var(--text-muted)',
                                                boxShadow: isCurrent ? '0 0 0 4px var(--accent-light)' : 'none',
                                            }}
                                        >
                                            {isCompleted
                                                ? <CheckCircle className="w-4 h-4" />
                                                : <span style={{ fontSize: '11px', fontWeight: 700 }}>{index + 1}</span>
                                            }
                                        </div>
                                        <span
                                            className="text-xs mt-2 font-medium whitespace-nowrap"
                                            style={{ color: isCurrent ? 'var(--accent-dark)' : 'var(--text-muted)' }}
                                        >
                                            {step.label}
                                        </span>
                                    </div>
                                    {index < steps.length - 1 && (
                                        <div
                                            className="h-0.5 mx-2"
                                            style={{
                                                width: '48px',
                                                background: index < currentStepIndex ? 'var(--accent)' : 'var(--border)',
                                            }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Main content grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Actions + Contact */}
                    <div className="space-y-4">
                        <div
                            className="rounded-2xl p-6"
                            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                        >
                            <h2
                                className="text-sm font-semibold uppercase tracking-wider mb-4"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                Gerenciar
                            </h2>
                            <ProjectActions
                                projectId={project.id}
                                currentStatus={project.status}
                                currentExtrasCost={project.extrasCost}
                                currentExtraPages={project.extraPages}
                                currentBinderyId={project.selectedBinderyId}
                                currentApprovalLink={project.approvalLink}
                                currentNotes={project.notes || ''}
                                currentCancellationReason={project.cancellationReason || null}
                                clientName={`${project.client.name}${project.client.secondaryName ? ` & ${project.client.secondaryName}` : ''}`}
                                projectName={project.albumType.name}
                                templates={approvalTemplates}
                            />
                        </div>

                        <div
                            className="rounded-2xl p-6"
                            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                        >
                            <h2
                                className="text-sm font-semibold uppercase tracking-wider mb-4"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                Contato
                            </h2>
                            <div className="space-y-3">
                                {[
                                    { label: 'Email', value: project.client.email },
                                    { label: 'WhatsApp', value: project.client.phone },
                                ].map(({ label, value }) => (
                                    <div key={label}>
                                        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                                            {label}
                                        </span>
                                        <p className="mt-0.5 text-sm font-medium" style={{ color: value ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                            {value || 'Não informado'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right: Financial */}
                    <div className="lg:col-span-2">
                        <div
                            className="rounded-2xl p-6 h-full"
                            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                        >
                            <h2
                                className="text-sm font-semibold uppercase tracking-wider mb-6"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                Resumo Financeiro
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                {/* Revenue */}
                                <div
                                    className="rounded-xl p-4"
                                    style={{ background: 'var(--green-light)', border: '1px solid #B8E5CF' }}
                                >
                                    <div className="flex items-center gap-2 mb-4">
                                        <TrendingUp className="w-4 h-4" style={{ color: 'var(--green)' }} />
                                        <h3 className="font-semibold text-sm" style={{ color: 'var(--green)' }}>
                                            Receita (Cliente)
                                        </h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        {[
                                            { label: 'Álbum Base', value: revenueBase },
                                            { label: `Lâminas Extras (${project.extraPages})`, value: revenueExtras },
                                            { label: 'Outros Adicionais', value: revenueOthers },
                                            ...(revenueReadjustment > 0 ? [{ label: 'Reajuste', value: revenueReadjustment }] : []),
                                        ].map(({ label, value }) => (
                                            <div key={label} className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                                                <span>{label}</span>
                                                <span className="font-medium">{formatMoney(value)}</span>
                                            </div>
                                        ))}
                                        <div
                                            className="flex justify-between font-bold pt-2"
                                            style={{ borderTop: '1px solid #B8E5CF', color: 'var(--green)', fontSize: '15px' }}
                                        >
                                            <span>Total</span>
                                            <span>{formatMoney(revenueTotal)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Costs */}
                                <div
                                    className="rounded-xl p-4"
                                    style={{ background: 'var(--red-light)', border: '1px solid #F5C0BC' }}
                                >
                                    <div className="flex items-center gap-2 mb-4">
                                        <TrendingDown className="w-4 h-4" style={{ color: 'var(--red)' }} />
                                        <h3 className="font-semibold text-sm" style={{ color: 'var(--red)' }}>
                                            Despesa (Produção)
                                        </h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                                            <span>Encadernadora</span>
                                            <span className="font-medium truncate ml-2" style={{ color: 'var(--text-primary)' }}>
                                                {project.selectedBindery?.name || '—'}
                                            </span>
                                        </div>
                                        {[
                                            { label: 'Custo Base', value: costBase },
                                            { label: `Custo Extras (${project.extraPages})`, value: costExtras },
                                        ].map(({ label, value }) => (
                                            <div key={label} className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                                                <span>{label}</span>
                                                <span className="font-medium">{formatMoney(value)}</span>
                                            </div>
                                        ))}
                                        <div
                                            className="flex justify-between font-bold pt-2"
                                            style={{ borderTop: '1px solid #F5C0BC', color: 'var(--red)', fontSize: '15px' }}
                                        >
                                            <span>Total</span>
                                            <span>{formatMoney(costTotal)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Profit */}
                            <div
                                className="rounded-xl p-4 flex items-center justify-between"
                                style={{ background: 'var(--surface-2)', border: '1.5px solid var(--border)' }}
                            >
                                <div>
                                    <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                                        Lucro Estimado
                                    </p>
                                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                        Receita − Despesa de produção
                                    </p>
                                </div>
                                <div
                                    className="text-2xl font-bold font-display"
                                    style={{ color: profit >= 0 ? 'var(--green)' : 'var(--red)' }}
                                >
                                    {formatMoney(profit)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Files */}
                <ProjectFiles
                    projectId={project.id}
                    files={project.files.map(f => ({ ...f, createdAt: f.createdAt.toISOString() }))}
                    clientName={project.client.name}
                    projectName={project.albumType.name}
                    templates={deliveryTemplates}
                />
            </div>
        </div>
    );
}
