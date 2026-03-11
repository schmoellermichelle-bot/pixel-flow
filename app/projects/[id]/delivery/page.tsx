import prisma from '@/lib/prisma';
import { Download, FileImage, FolderOpen } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface DeliveryPageProps {
    params: Promise<{ id: string }>;
}

export default async function DeliveryPage({ params }: DeliveryPageProps) {
    const { id } = await params;

    const project = await prisma.albumProject.findUnique({
        where: { id },
        include: {
            client: true,
            files: {
                orderBy: { createdAt: 'desc' }
            }
        }
    });

    if (!project) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <FolderOpen className="w-16 h-16 text-gray-300 mb-4" />
                <h1 className="text-xl font-bold text-gray-900">Projeto não encontrado</h1>
                <p className="text-gray-500">O link pode estar expirado ou incorreto.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white rounded-lg shadow-sm p-8 mb-8 text-center">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name || 'Álbum'}</h1>
                    <p className="text-gray-500">
                        {project.client.name}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                        {new Date(project.client.eventDate).toLocaleDateString()}
                    </p>
                </div>

                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                            <FolderOpen className="w-5 h-5 text-blue-500" />
                            Arquivos para Download ({project.files.length})
                        </h2>
                    </div>

                    {project.files.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            Nenhum arquivo disponível para download no momento.
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {project.files.map((file) => (
                                <div key={file.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-4 overflow-hidden">
                                        <div className="bg-gray-100 p-2 rounded">
                                            <FileImage className="w-6 h-6 text-gray-500" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-medium text-gray-900 truncate">{file.filename}</p>
                                            <p className="text-xs text-gray-500">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB • {file.createdAt.toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <a
                                        href={file.url}
                                        download
                                        className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        Baixar
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="mt-8 text-center text-sm text-gray-400">
                    <p>PixelFlow Delivery System</p>
                </div>
            </div>
        </div>
    );
}
