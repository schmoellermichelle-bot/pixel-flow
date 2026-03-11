'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Bindery } from '@prisma/client';

interface ProjectActionsProps {
    projectId: string;
    currentStatus: string;
    currentExtrasCost: number;
    currentExtraPages: number;
    currentBinderyId: string | null;
    currentApprovalLink: string | null;
    currentNotes: string;
    currentCancellationReason?: string | null;
    clientName: string;
    projectName: string;
    templates?: {
        whatsapp: { content: string } | null;
        email: { subject: string | null; content: string } | null;
    };
}

const statusOptions = [
    { value: 'CONTRACTED', label: 'Contratado' },
    { value: 'DESIGN', label: 'Em Design' },
    { value: 'WAITING_APPROVAL', label: 'Aguardando Aprovação' },
    { value: 'APPROVED', label: 'Aprovado' },
    { value: 'WAITING_PAYMENT', label: 'Aguardando Pagamento' },
    { value: 'BINDING', label: 'Encadernação' },
    { value: 'DELIVERED', label: 'Entregue' },
    { value: 'CANCELLED', label: 'Produção Cancelada' },
];

export function ProjectActions({
    projectId,
    currentStatus,
    currentExtrasCost,
    currentExtraPages,
    currentBinderyId,
    currentApprovalLink,
    currentNotes,
    currentCancellationReason,
    clientName,
    projectName,
    templates,
}: ProjectActionsProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [binderies, setBinderies] = useState<Bindery[]>([]);

    const [status, setStatus] = useState(currentStatus);
    const [extrasCost, setExtrasCost] = useState(currentExtrasCost.toString());
    const [extraPages, setExtraPages] = useState(currentExtraPages.toString());
    const [binderyId, setBinderyId] = useState(currentBinderyId || '');
    const [notes, setNotes] = useState(currentNotes);
    const [approvalLink, setApprovalLink] = useState(currentApprovalLink || '');

    const [cancellationReason, setCancellationReason] = useState(currentCancellationReason || '');

    useEffect(() => {
        fetch('/api/binderies')
            .then((res) => res.json())
            .then((data) => setBinderies(data))
            .catch(console.error);
    }, []);

    const handleUpdate = async () => {
        setIsLoading(true);
        try {
            // Lógica de Automação: Se adicionou link e não estava em aprovação, muda para Aguardando Aprovação
            let newStatus = status;
            if (approvalLink && !currentApprovalLink && status !== 'WAITING_APPROVAL' && status !== 'BINDING' && status !== 'DELIVERED' && status !== 'CANCELLED') {
                newStatus = 'WAITING_APPROVAL';
            }

            let finalCancellationReason = null;
            if (status === 'CANCELLED') {
                if (!cancellationReason.trim()) {
                    // Se não tiver motivo no estado (edição direta), pede pro usuário
                    const reason = window.prompt('Por favor, informe o motivo do cancelamento:');
                    if (!reason) {
                        setIsLoading(false);
                        return; // Cancela ação se não der motivo
                    }
                    finalCancellationReason = reason;
                    setCancellationReason(reason);
                } else {
                    finalCancellationReason = cancellationReason;
                }
            } else {
                // Se mudou de Cancelado para outro status, limpa o motivo? 
                // Melhor manter o histórico ou limpar? Vamos limpar se reativar.
                finalCancellationReason = null;
            }

            const response = await fetch(`/api/projects/${projectId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: newStatus,
                    extrasCost: parseFloat(extrasCost) || 0,
                    extraPages: parseInt(extraPages) || 0,
                    selectedBinderyId: binderyId || null,
                    approvalLink: approvalLink || null,
                    cancellationReason: finalCancellationReason,
                    notes,
                }),
            });

            if (!response.ok) throw new Error('Falha ao atualizar');

            setIsEditing(false);
            router.refresh();
        } catch (error) {
            console.error(error);
            alert('Erro ao atualizar projeto');
        } finally {
            setIsLoading(false);
        }
    };

    const selectedBinderyName = binderies.find(b => b.id === currentBinderyId)?.name || 'Não selecionada';

    const formatMessage = (content: string, link: string) => {
        return content
            .replace(/{clientName}/g, clientName)
            .replace(/{projectName}/g, projectName)
            .replace(/{link}/g, link);
    };

    if (!isEditing) {
        return (
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Status Atual</label>
                    <p className={`font-medium mt-1 ${currentStatus === 'CANCELLED' ? 'text-red-600' : 'text-gray-900'}`}>
                        {statusOptions.find((o) => o.value === currentStatus)?.label || currentStatus}
                    </p>
                    {currentStatus === 'CANCELLED' && currentCancellationReason && (
                        <p className="text-sm text-red-500 mt-1">
                            <strong>Motivo:</strong> {currentCancellationReason}
                        </p>
                    )}
                </div>

                {currentApprovalLink && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Link de Aprovação</label>
                        <a href={currentApprovalLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm mt-1 block truncate">
                            {currentApprovalLink}
                        </a>
                        <div className="flex gap-2 mt-2">
                            <button
                                onClick={() => {
                                    // Link interno para aprovação
                                    const approvalPageLink = `${window.location.origin}/projects/${projectId}/approve`;

                                    const defaultText = `Olá ${clientName}! Segue o link para aprovação do seu álbum (${projectName}): ${approvalPageLink}`;
                                    const template = templates?.whatsapp?.content;
                                    const text = template ? formatMessage(template, approvalPageLink) : defaultText;

                                    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
                                    window.open(url, '_blank');
                                }}
                                className="text-green-700 hover:text-green-900 bg-green-50 hover:bg-green-100 px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors"
                            >
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                                Enviar WhatsApp
                            </button>
                            <button
                                onClick={() => {
                                    const approvalPageLink = `${window.location.origin}/projects/${projectId}/approve`;

                                    const defaultSubject = `Aprovação do Álbum - ${clientName}`;
                                    const defaultBody = `Olá ${clientName},\n\nSegue o link para aprovação do seu álbum (${projectName}):\n${approvalPageLink}\n\nPor favor, acesse o link e clique em 'Aprovar Álbum' se estiver tudo correto.\n\nFico no aguardo!`;

                                    const subjectTemplate = templates?.email?.subject;
                                    const bodyTemplate = templates?.email?.content;

                                    const subject = subjectTemplate ? formatMessage(subjectTemplate, approvalPageLink) : defaultSubject;
                                    const body = bodyTemplate ? formatMessage(bodyTemplate, approvalPageLink) : defaultBody;

                                    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                                    window.open(url, '_blank');
                                }}
                                className="text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors"
                            >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                Enviar Email
                            </button>
                            {/* Botão de envio automático removido/ocultado por enquanto ou mantido como alternativa? Vamos manter mas atualizado. */}
                            <button
                                onClick={async () => {
                                    if (!confirm(`Deseja enviar o email de aprovação para ${clientName} agora?`)) return;
                                    try {
                                        // TODO: Atualizar API notify também para usar o link interno? 
                                        // Na verdade, o email automático via API notify usa o link salvo no banco (approvalLink).
                                        // Se quisermos que o email automático mande o link da página interna, precisamos ajustar a API notify.
                                        // Mas por hora, vamos focar nos botões manuais que o usuário pediu.
                                        const res = await fetch(`/api/projects/${projectId}/notify`, {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ type: 'APPROVAL' })
                                        });
                                        if (res.ok) alert('Email enviado com sucesso!');
                                        else alert('Erro ao enviar email.');
                                    } catch (e) {
                                        console.error(e);
                                        alert('Erro ao enviar email.');
                                    }
                                }}
                                className="text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors"
                            >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                Enviar Email (Sistema)
                            </button>
                        </div>
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700">Encadernadora</label>
                    <p className="text-gray-900 text-sm mt-1">{selectedBinderyName}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lâminas Extras</label>
                        <p className="text-gray-900 text-sm mt-1">{currentExtraPages}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Outros Extras (R$)</label>
                        <p className="text-gray-900 text-sm mt-1">R$ {currentExtrasCost.toFixed(2)}</p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Notas</label>
                    <p className="text-gray-600 text-sm mt-1 whitespace-pre-wrap">{currentNotes || 'Nenhuma nota adicionada.'}</p>
                </div>

                <button
                    onClick={() => setIsEditing(true)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md transition-colors w-full text-sm font-medium"
                >
                    Editar Detalhes
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                >
                    {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link de Aprovação (URL)</label>
                <input
                    type="url"
                    placeholder="https://..."
                    value={approvalLink}
                    onChange={(e) => setApprovalLink(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                />
                <p className="text-xs text-gray-500 mt-1">Ao adicionar um link, o status mudará para "Aguardando Aprovação".</p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Encadernadora</label>
                <select
                    value={binderyId}
                    onChange={(e) => setBinderyId(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                >
                    <option value="">Selecione...</option>
                    {binderies.map((b) => (
                        <option key={b.id} value={b.id}>
                            {b.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lâminas Extras (Qtd)
                    </label>
                    <input
                        type="number"
                        min="0"
                        value={extraPages}
                        onChange={(e) => setExtraPages(e.target.value)}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Outros Extras (R$)
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        value={extrasCost}
                        onChange={(e) => setExtrasCost(e.target.value)}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notas / Observações
                </label>
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                />
            </div>

            <div className="flex gap-2">
                <button
                    onClick={handleUpdate}
                    disabled={isLoading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors text-sm font-medium flex justify-center items-center"
                >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar'}
                </button>
                <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md transition-colors text-sm font-medium"
                >
                    Cancelar
                </button>
            </div>
        </div>
    );
}
