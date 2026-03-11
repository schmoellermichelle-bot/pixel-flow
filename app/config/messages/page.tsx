'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2, MessageSquare, Mail } from 'lucide-react';
import Link from 'next/link';

type MessageTemplate = {
    type: 'APPROVAL_EMAIL' | 'APPROVAL_WHATSAPP' | 'DELIVERY_EMAIL' | 'DELIVERY_WHATSAPP';
    subject?: string;
    content: string;
    isCustom?: boolean;
};

export default function MessageConfigPage() {
    const router = useRouter();
    const [templates, setTemplates] = useState<MessageTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/config/templates')
            .then(res => res.json())
            .then(data => {
                setTemplates(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleSave = async (template: MessageTemplate) => {
        setSaving(template.type);
        try {
            const res = await fetch('/api/config/templates', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(template)
            });

            if (!res.ok) throw new Error('Falha ao salvar');

            // Mark as custom locally to update UI if needed
            setTemplates(prev => prev.map(t => t.type === template.type ? { ...t, isCustom: true } : t));

            // Optional toast or notification
        } catch (error) {
            console.error(error);
            alert('Erro ao salvar template');
        } finally {
            setSaving(null);
        }
    };

    const updateTemplate = (type: string, field: 'subject' | 'content', value: string) => {
        setTemplates(prev => prev.map(t => {
            if (t.type === type) {
                return { ...t, [field]: value };
            }
            return t;
        }));
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    const groups = [
        {
            title: 'Aprovação: WhatsApp',
            type: 'APPROVAL_WHATSAPP',
            icon: <MessageSquare className="w-5 h-5 text-green-600" />,
            description: 'Mensagem enviada via WhatsApp para o cliente aprovar o álbum.'
        },
        {
            title: 'Aprovação: Email',
            type: 'APPROVAL_EMAIL',
            icon: <Mail className="w-5 h-5 text-blue-600" />,
            description: 'Email enviado para o cliente aprovar o álbum.'
        },
        {
            title: 'Entrega: WhatsApp',
            type: 'DELIVERY_WHATSAPP',
            icon: <MessageSquare className="w-5 h-5 text-green-600" />,
            description: 'Mensagem enviada via WhatsApp com os arquivos finais.'
        },
        {
            title: 'Entrega: Email',
            type: 'DELIVERY_EMAIL',
            icon: <Mail className="w-5 h-5 text-blue-600" />,
            description: 'Email enviado com os arquivos finais.'
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50/50 p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-4">
                    <Link
                        href="/config"
                        className="p-2 -ml-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Mensagens Padrão</h1>
                        <p className="text-gray-500">Personalize os textos enviados aos clientes</p>
                    </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-blue-800 mb-2">Variáveis Disponíveis</h3>
                    <div className="flex flex-wrap gap-2 text-xs text-blue-700">
                        <code className="bg-blue-100 px-2 py-1 rounded">{'{clientName}'}</code> - Nome do Cliente
                        <code className="bg-blue-100 px-2 py-1 rounded">{'{projectName}'}</code> - Nome do Projeto/Álbum
                        <code className="bg-blue-100 px-2 py-1 rounded">{'{link}'}</code> - Link de Aprovação ou Entrega
                    </div>
                </div>

                <div className="space-y-6">
                    {groups.map(group => {
                        const template = templates.find(t => t.type === group.type);
                        if (!template) return null;

                        return (
                            <div key={group.type} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-gray-50 rounded-lg">{group.icon}</div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{group.title}</h3>
                                            <p className="text-sm text-gray-500">{group.description}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleSave(template)}
                                        disabled={saving === group.type}
                                        className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                    >
                                        {saving === group.type ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                        Salvar
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {template.subject !== undefined && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Assunto
                                            </label>
                                            <input
                                                type="text"
                                                value={template.subject}
                                                onChange={(e) => updateTemplate(group.type, 'subject', e.target.value)}
                                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
                                            />
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Conteúdo
                                        </label>
                                        <textarea
                                            value={template.content}
                                            onChange={(e) => updateTemplate(group.type, 'content', e.target.value)}
                                            rows={6}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
