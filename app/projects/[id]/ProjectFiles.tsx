'use client';

import { useState, useEffect } from 'react';
import { Upload, X, FileImage, Loader2, ExternalLink } from 'lucide-react';

interface ProjectFile {
    id: string;
    filename: string;
    url: string;
    size: number;
    createdAt: string;
}

interface ProjectFilesProps {
    projectId: string;
    files: ProjectFile[];
    clientName: string;
    projectName: string;
    templates: {
        whatsapp: { content: string } | null;
        email: { subject: string | null; content: string } | null;
    };
}

export function ProjectFiles({ projectId, files: initialFiles, clientName, projectName, templates }: ProjectFilesProps) {
    const [files, setFiles] = useState<ProjectFile[]>(initialFiles);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return;

        setIsUploading(true);
        const formData = new FormData();

        // Upload one by one for simplicity and progress feedback
        for (let i = 0; i < e.target.files.length; i++) {
            const file = e.target.files[i];
            const data = new FormData();
            data.append('file', file);
            data.append('projectId', projectId);

            try {
                const res = await fetch('/api/upload', {
                    method: 'POST',
                    body: data,
                });

                if (res.ok) {
                    const json = await res.json();
                    setFiles(prev => [json.file, ...prev]);
                } else {
                    console.error('Upload failed for', file.name);
                }
            } catch (err) {
                console.error(err);
            }
        }

        setIsUploading(false);
        // Reset input
        e.target.value = '';
    };

    const handleDelete = async (fileId: string) => {
        if (!confirm('Tem certeza que deseja apagar este arquivo?')) return;

        // Optimistic update
        setFiles(prev => prev.filter(f => f.id !== fileId));

        try {
            await fetch(`/api/files/${fileId}`, { method: 'DELETE' });
        } catch (err) {
            console.error(err);
            alert('Erro ao apagar arquivo');
        }
    };

    const [origin, setOrigin] = useState('');

    useEffect(() => {
        setOrigin(window.location.origin);
    }, []);

    const deliveryLink = origin ? `${origin}/projects/${projectId}/delivery` : '';

    const copyLink = () => {
        if (!deliveryLink) return;
        navigator.clipboard.writeText(deliveryLink);
        alert('Link copiado para a área de transferência!');
    };

    const formatMessage = (content: string, link: string) => {
        return content
            .replace(/{clientName}/g, clientName)
            .replace(/{projectName}/g, projectName)
            .replace(/{link}/g, link);
    };

    const shareWhatsApp = () => {
        const defaultText = `Olá ${clientName}! Segue o link para download dos arquivos do seu álbum (${projectName}): ${deliveryLink}`;
        const template = templates?.whatsapp?.content;
        const text = template ? formatMessage(template, deliveryLink) : defaultText;

        const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
    };

    const shareEmail = () => {
        const defaultSubject = `Arquivos do Álbum - ${clientName}`;
        const defaultBody = `Olá ${clientName},\n\nSegue o link para download dos arquivos do seu álbum (${projectName}):\n${deliveryLink}\n\nQualquer dúvida, estou à disposição.`;

        const subjectTemplate = templates?.email?.subject;
        const bodyTemplate = templates?.email?.content;

        const subject = subjectTemplate ? formatMessage(subjectTemplate, deliveryLink) : defaultSubject;
        const body = bodyTemplate ? formatMessage(bodyTemplate, deliveryLink) : defaultBody;

        const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(url, '_blank');
    };

    return (
        <div className="bg-white rounded-lg shadow p-6 mt-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h3 className="text-lg font-bold text-gray-900">Arquivos da Encadernadora</h3>
                <div className="flex gap-2">
                    <button
                        onClick={copyLink}
                        className="text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Copiar Link
                    </button>
                    <button
                        onClick={shareWhatsApp}
                        className="text-green-700 hover:text-green-900 bg-green-100 hover:bg-green-200 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                        WhatsApp
                    </button>
                    <button
                        onClick={shareEmail}
                        className="text-blue-700 hover:text-blue-900 bg-blue-100 hover:bg-blue-200 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        Email
                    </button>
                </div>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors relative">
                <input
                    type="file"
                    multiple
                    accept="image/*,.pdf,.zip"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isUploading}
                />
                <div className="flex flex-col items-center">
                    {isUploading ? (
                        <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-3" />
                    ) : (
                        <Upload className="w-10 h-10 text-gray-400 mb-3" />
                    )}
                    <p className="text-gray-600 font-medium">
                        {isUploading ? 'Enviando arquivos...' : 'Arraste arquivos ou clique para selecionar'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF ou ZIP</p>
                </div>
            </div>

            {files.length > 0 && (
                <div className="mt-6 space-y-2">
                    {files.map((file) => (
                        <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                            <div className="flex items-center gap-3 overflow-hidden">
                                <FileImage className="w-5 h-5 text-gray-500 flex-shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">{file.filename}</p>
                                    <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href={file.url}
                                    download
                                    className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                                >
                                    Baixar
                                </a>
                                {/* Delete not implemented in backend yet, purely frontend optimistic for now */}
                                <button
                                    onClick={() => handleDelete(file.id)}
                                    className="text-red-500 hover:text-red-700 p-1"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
