'use client';

import { useState } from 'react';
import { AlertTriangle, DollarSign, Save, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ReadjustmentAlertProps {
    projectId: string;
    eventDate: Date;
    currentReadjustmentValue: number;
}

export function ReadjustmentAlert({ projectId, eventDate, currentReadjustmentValue }: ReadjustmentAlertProps) {
    const router = useRouter();
    const [value, setValue] = useState(currentReadjustmentValue.toString());
    const [isSaving, setIsSaving] = useState(false);

    // Lógica para verificar se passaram 2 anos
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - eventDate.getTime());
    const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365);
    const showWarning = diffYears >= 2;

    if (!showWarning) return null;

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await fetch(`/api/projects/${projectId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    readjustmentValue: parseFloat(value) || 0,
                }),
            });

            if (!response.ok) throw new Error('Falha ao salvar');
            router.refresh();
            alert('Valor de reajuste salvo!');
        } catch (error) {
            console.error(error);
            alert('Erro ao salvar reajuste.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div className="flex items-start">
                    <AlertTriangle className="text-yellow-500 w-5 h-5 mr-3 mt-0.5" />
                    <div>
                        <h3 className="font-bold text-yellow-800">Atenção: Reajuste Necessário</h3>
                        <p className="text-sm text-yellow-700 mt-1 max-w-xl">
                            Este evento ocorreu há mais de 2 anos ({eventDate.toLocaleDateString()}).
                            Verifique se é necessário aplicar reajuste de valores.
                        </p>
                    </div>
                </div>

                <div className="flex items-end gap-2 bg-white p-3 rounded-lg shadow-sm border border-yellow-200">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase">Valor do Reajuste</label>
                        <div className="relative mt-1">
                            <span className="absolute left-2 top-1.5 text-gray-400 text-sm">R$</span>
                            <input
                                type="number"
                                step="0.01"
                                className="pl-8 pr-2 py-1 w-32 border-gray-300 rounded text-sm focus:ring-yellow-500 focus:border-yellow-500"
                                value={value}
                                onChange={(e) => setValue(e.target.value)}
                            />
                        </div>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white p-1.5 rounded transition-colors disabled:opacity-50"
                        title="Salvar Reajuste"
                    >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    </button>
                </div>
            </div>
        </div>
    );
}
