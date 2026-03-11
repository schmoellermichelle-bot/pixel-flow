import prisma from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Circle, DollarSign, FileText, Wallet, Plus } from 'lucide-react';
import { ProjectActions } from './ProjectActions';
import { ReadjustmentAlert } from './ReadjustmentAlert';
import { ProjectFiles } from './ProjectFiles';
import { StatusBadge } from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ id: string }>;
}

import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function ProjectDetailsPage({ params }: PageProps) {
    const session = await auth();
    if (!session?.user?.id) {
        redirect('/login');
    }

    const { id } = await params;

    const project = await prisma.albumProject.findFirst({
        where: { id, userId: session.user.id },
        include: {
            client: true, // Removed nested include
            albumType: true, // Added direct include
            selectedBindery: {
                include: {
                    prices: true
                }
            },
            files: {
                orderBy: { createdAt: 'desc' }
            }
        },
    });

    if (!project) {
        return <div>Projeto não encontrado</div>;
    }

    // --- Lógica de Negócio ---

    const eventDate = new Date(project.client.eventDate);

    // 2. Cálculos Financeiros
    const albumType = project.albumType; // Accessed directly

    // Receita (O que o cliente paga)
    const revenueBase = project.isContracted ? 0 : albumType.salePriceBase; // Updated flag check
    const revenueExtras = project.extraPages * albumType.salePriceExtraPage;
    const revenueOthers = project.extrasCost;
    const revenueReadjustment = project.readjustmentValue || 0;

    const revenueTotal = revenueBase + revenueExtras + revenueOthers + revenueReadjustment;

    // Despesa (O que o fotógrafo paga)
    let costBase = 0;
    let costExtras = 0;

    if (project.selectedBindery) {
        // Buscar o preço específico desta encadernadora para este álbum
        const priceTable = project.selectedBindery.prices.find(
            (p) => p.albumTypeId === albumType.id
        );

        if (priceTable) {
            costBase = priceTable.costBase;
            costExtras = project.extraPages * priceTable.costExtraPage;
        }
    }
    const costTotal = costBase + costExtras;
    const profit = revenueTotal - costTotal;

    // --- Formatação de Moeda ---
    const formatMoney = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    const steps = [
        { key: 'CONTRACTED', label: 'Contratado' },
        { key: 'DESIGN', label: 'Design' },
        { key: 'WAITING_APPROVAL', label: 'Aprovação' },
        { key: 'APPROVED', label: 'Aprovado' },
        { key: 'WAITING_PAYMENT', label: 'Pagamento' },
        { key: 'BINDING', label: 'Encadernação' },
        { key: 'DELIVERED', label: 'Entregue' },
    ];

    if (project.status === 'CANCELLED') {
        steps.push({ key: 'CANCELLED', label: 'Cancelado' });
    }

    const currentStepIndex = steps.findIndex((s) => s.key === project.status);

    // --- Templates de Mensagem ---
    const templates = await prisma.messageTemplate.findMany();

    const getTemplate = (type: string) => {
        const found = templates.find(t => t.type === type);
        return found ? { subject: found.subject, content: found.content } : null;
    };

    const approvalTemplates = {
        whatsapp: getTemplate('APPROVAL_WHATSAPP'),
        email: getTemplate('APPROVAL_EMAIL')
    };

    const deliveryTemplates = {
        whatsapp: getTemplate('DELIVERY_WHATSAPP'),
        email: getTemplate('DELIVERY_EMAIL')
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-5xl mx-auto">
                <Link
                    href="/"
                    className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar para Dashboard
                </Link>

                {/* Alerta de Reajuste */}
                <ReadjustmentAlert
                    projectId={project.id}
                    eventDate={eventDate}
                    currentReadjustmentValue={project.readjustmentValue}
                />

                {/* Header */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                {project.client.name} {project.client.secondaryName && <span className="text-gray-400 font-normal">& {project.client.secondaryName}</span>}
                            </h1>
                            <div className="text-gray-500 space-y-1">
                                <p>Data do Evento: {eventDate.toLocaleDateString('pt-BR')}</p>
                                <div className="flex items-center gap-2">
                                    <p className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-sm font-medium inline-block">
                                        {albumType.name}
                                    </p>
                                    {project.isContracted && (
                                        <span className="text-xs text-gray-400 border border-gray-200 px-2 py-0.5 rounded">Incluso no Contrato</span>
                                    )}
                                    {project.historicalContractValue && (
                                        <span className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 px-2 py-0.5 rounded">
                                            Contrato Antigo: {formatMoney(project.historicalContractValue)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <Link
                                href={`/projects/new?clientId=${project.clientId}`}
                                className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                Adicionar Álbum Extra
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Progress Stepper */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6 overflow-x-auto">
                    <h2 className="text-lg font-semibold mb-4">Progresso</h2>
                    <div className="flex items-center min-w-max">
                        {steps.map((step, index) => {
                            const isCompleted = index < currentStepIndex;
                            const isCurrent = index === currentStepIndex;

                            return (
                                <div key={step.key} className="flex items-center">
                                    <div className={`flex flex-col items-center relative z-10`}>
                                        <div
                                            className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${isCompleted || isCurrent
                                                ? 'bg-blue-600 border-blue-600 text-white'
                                                : 'bg-white border-gray-300 text-gray-300'
                                                }`}
                                        >
                                            {isCompleted ? <CheckCircle className="w-5 h-5" /> : <span className="text-xs font-bold">{index + 1}</span>}
                                        </div>
                                        <span className={`text-xs mt-2 font-medium ${isCurrent ? 'text-blue-600' : 'text-gray-500'}`}>
                                            {step.label}
                                        </span>
                                    </div>
                                    {index < steps.length - 1 && (
                                        <div
                                            className={`h-1 w-16 mx-2 ${index < currentStepIndex ? 'bg-blue-600' : 'bg-gray-200'
                                                }`}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Coluna 1: Ações */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Circle className="w-5 h-5 text-blue-600" />
                                Gerenciar Projeto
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

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-gray-600" />
                                Contato
                            </h2>
                            <div className="space-y-3 text-sm">
                                <p><span className="font-medium">Email:</span> {project.client.email || 'Não informado'}</p>
                                <p><span className="font-medium">WhatsApp:</span> {project.client.phone || 'Não informado'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Coluna 2: Financeiro */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-sm p-6 h-full">
                            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                                <Wallet className="w-5 h-5 text-green-600" />
                                Resumo Financeiro
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Receitas */}
                                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                                    <h3 className="font-bold text-green-800 mb-3 border-b border-green-200 pb-2">Receita (Cliente)</h3>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span>Álbum Base:</span>
                                            <span>{formatMoney(revenueBase)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Lâminas Extras ({project.extraPages} un):</span>
                                            <span>{formatMoney(revenueExtras)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Outros Adicionais:</span>
                                            <span>{formatMoney(revenueOthers)}</span>
                                        </div>
                                        {revenueReadjustment > 0 && (
                                            <div className="flex justify-between text-yellow-700 font-medium">
                                                <span>Reajuste:</span>
                                                <span>{formatMoney(revenueReadjustment)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between font-bold text-lg pt-2 border-t border-green-200 text-green-900">
                                            <span>Total Receita:</span>
                                            <span>{formatMoney(revenueTotal)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Despesas */}
                                <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                                    <h3 className="font-bold text-red-800 mb-3 border-b border-red-200 pb-2">Despesa (Produção)</h3>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Encadernadora:</span>
                                            <span className="font-medium">{project.selectedBindery?.name || 'Não Selecionada'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Custo Base:</span>
                                            <span>{formatMoney(costBase)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Custo Extras ({project.extraPages} un):</span>
                                            <span>{formatMoney(costExtras)}</span>
                                        </div>
                                        <div className="flex justify-between font-bold text-lg pt-2 border-t border-red-200 text-red-900">
                                            <span>Total Custo:</span>
                                            <span>{formatMoney(costTotal)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Lucro */}
                            <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200 flex justify-between items-center">
                                <div>
                                    <span className="block text-gray-500 text-sm font-medium">Lucro Estimado</span>
                                    <span className="text-xs text-gray-400">Receita - Despesa</span>
                                </div>
                                <div className={`text-2xl font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatMoney(profit)}
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                <ProjectFiles
                    projectId={project.id}
                    files={project.files.map(f => ({
                        ...f,
                        createdAt: f.createdAt.toISOString()
                    }))}
                    clientName={project.client.name}
                    projectName={project.albumType.name} // Using albumType name as project name fallback/primary
                    templates={deliveryTemplates}
                />
            </div>
        </div>
    );
}
