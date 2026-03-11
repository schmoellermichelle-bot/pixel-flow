'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle, ExternalLink, Loader2 } from 'lucide-react';

interface ProjectData {
    id: string;
    name: string;
    client: {
        name: string;
    };
    albumType: {
        name: string;
    };
    approvalLink: string | null;
    status: string;
}

export default function ApprovalPage() {
    const params = useParams();
    const [project, setProject] = useState<ProjectData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isApproving, setIsApproving] = useState(false);
    const [isApproved, setIsApproved] = useState(false);

    useEffect(() => {
        if (!params.id) return;
        fetch(`/api/projects/${params.id}`)
            .then(res => res.json())
            .then(data => {
                setProject(data);
                if (data.status === 'APPROVED' || data.status === 'BINDING' || data.status === 'DELIVERED') {
                    setIsApproved(true);
                }
            })
            .catch(console.error)
            .finally(() => setIsLoading(false));
    }, [params.id]);

    const handleApprove = async () => {
        if (!project) return;
        if (!confirm('Tem certeza que deseja aprovar o álbum? Esta ação notificará o fotógrafo.')) return;

        setIsApproving(true);
        try {
            const res = await fetch(`/api/projects/${project.id}/approve`, {
                method: 'POST',
            });

            if (res.ok) {
                setIsApproved(true);
                alert('Álbum aprovado com sucesso! Obrigado.');
            } else {
                alert('Erro ao aprovar álbum. Tente novamente.');
            }
        } catch (error) {
            console.error(error);
            alert('Erro ao aprovar álbum.');
        } finally {
            setIsApproving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!project) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Projeto não encontrado.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl">
                <div className="p-8">
                    <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold mb-1">
                        Aprovação de Álbum
                    </div>
                    <h1 className="block mt-1 text-2xl leading-tight font-bold text-gray-900">
                        {project.client.name} - {project.name || project.albumType.name}
                    </h1>

                    <p className="mt-4 text-gray-600 text-sm">
                        Olá! Por favor, revise seu álbum clicando no botão abaixo. Se estiver tudo certo, clique em "Aprovar Álbum" para iniciarmos a produção.
                    </p>

                    <div className="mt-8 space-y-4">
                        {project.approvalLink && (
                            <a
                                href={project.approvalLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md shadow-sm text-base font-medium text-gray-700 bg-white hover:bg-gray-50"
                            >
                                <ExternalLink className="w-5 h-5 mr-2" />
                                Ver Fotos (Link Externo)
                            </a>
                        )}

                        {isApproved ? (
                            <div className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-green-600 cursor-default">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                Álbum Aprovado!
                            </div>
                        ) : (
                            <button
                                onClick={handleApprove}
                                disabled={isApproving}
                                className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {isApproving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'APROVAR ÁLBUM'}
                            </button>
                        )}
                    </div>

                    {isApproved && (
                        <p className="mt-4 text-center text-sm text-green-600 font-medium">
                            Obrigado! O fotógrafo já foi notificado.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
