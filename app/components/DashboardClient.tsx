'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Settings, Plus, LayoutGrid, List, Palette, CheckCircle, CreditCard, BookOpen, AlertTriangle } from 'lucide-react';
import { ProjectCard } from '@/components/ProjectCard';
import { AlbumProject, Client, AlbumType } from '@prisma/client';

type ProjectWithClient = AlbumProject & {
    client: Client;
    albumType: AlbumType;
};

import { UserMenu } from '@/app/components/user-menu';

interface DashboardClientProps {
    projects: ProjectWithClient[];
    user: { name?: string | null; email?: string | null };
}

export function DashboardClient({ projects, user }: DashboardClientProps) {
    const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
    const [showOverdue, setShowOverdue] = useState(false);

    // --- Estatísticas ---
    const now = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(now.getFullYear() - 1);

    const stats = {
        design: 0,
        approval: 0,
        payment: 0,
        binding: 0,
        overdue: 0,
    };

    projects.forEach((p) => {
        if (p.status === 'DESIGN') stats.design++;
        if (p.status === 'WAITING_APPROVAL') stats.approval++;
        if (p.status === 'WAITING_PAYMENT') stats.payment++;
        if (p.status === 'BINDING') stats.binding++;

        // Atraso Crítico: Não entregue com evento há mais de 1 ano
        const eventDate = new Date(p.client.eventDate);
        if (p.status !== 'DELIVERED' && p.status !== 'CANCELLED' && eventDate < oneYearAgo) {
            stats.overdue++;
        }
    });

    // --- Filtragem ---
    const filteredProjects = projects.filter((p) => {
        if (showOverdue) {
            const eventDate = new Date(p.client.eventDate);
            return p.status !== 'DELIVERED' && p.status !== 'CANCELLED' && eventDate < oneYearAgo;
        }
        if (selectedStatus) {
            return p.status === selectedStatus;
        }
        return false; // Se nada selecionado, não mostra nada
    });

    const handleStatusClick = (status: string) => {
        setShowOverdue(false);
        if (selectedStatus === status) {
            setSelectedStatus(null); // Toggle off
        } else {
            setSelectedStatus(status);
        }
    };

    const handleOverdueClick = () => {
        setSelectedStatus(null);
        setShowOverdue(!showOverdue); // Toggle
    };

    const handleShowAll = () => {
        setSelectedStatus('ALL');
        setShowOverdue(false);
    }

    // Projetos a mostrar quando "Ver Todos" está ativo (ou lógica para mostrar tudo)
    const projectsToDisplay = selectedStatus === 'ALL'
        ? projects
        : filteredProjects;


    return (
        <main className="min-h-screen bg-gray-50/50 p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">PixelFlow</h1>
                        <p className="text-gray-500 mt-1">Gestão de Produção de Álbuns</p>
                    </div>
                    <div className="flex gap-3 items-center">
                        {user.email !== 'admin@pixel.com' && (
                            <>
                                <Link
                                    href="/config"
                                    className="bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-sm font-medium text-sm"
                                >
                                    <Settings size={18} />
                                    Configurações
                                </Link>
                                <UserMenu user={user} />
                                <Link
                                    href="/clients/new"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-200 font-medium text-sm"
                                >
                                    <Plus size={18} />
                                    Novo Projeto
                                </Link>
                            </>
                        )}
                        {user.email === 'admin@pixel.com' && <UserMenu user={user} />}
                    </div>
                </header>

                {/* --- Stats Cards (Clicáveis) --- */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
                    <div
                        onClick={() => handleStatusClick('DESIGN')}
                        className={`cursor-pointer relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg group ${selectedStatus === 'DESIGN' ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-300' : 'bg-white border-gray-100 hover:border-blue-100'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Em Design</p>
                                <h3 className={`text-3xl font-bold ${selectedStatus === 'DESIGN' ? 'text-blue-700' : 'text-gray-900'}`}>{stats.design}</h3>
                            </div>
                            <div className={`p-2.5 rounded-xl ${selectedStatus === 'DESIGN' ? 'bg-blue-200 text-blue-700' : 'bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600'} transition-colors`}>
                                <Palette size={20} />
                            </div>
                        </div>
                    </div>

                    <div
                        onClick={() => handleStatusClick('WAITING_APPROVAL')}
                        className={`cursor-pointer relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg group ${selectedStatus === 'WAITING_APPROVAL' ? 'bg-yellow-50 border-yellow-200 ring-1 ring-yellow-300' : 'bg-white border-gray-100 hover:border-yellow-100'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Aprovação</p>
                                <h3 className={`text-3xl font-bold ${selectedStatus === 'WAITING_APPROVAL' ? 'text-yellow-700' : 'text-gray-900'}`}>{stats.approval}</h3>
                            </div>
                            <div className={`p-2.5 rounded-xl ${selectedStatus === 'WAITING_APPROVAL' ? 'bg-yellow-200 text-yellow-700' : 'bg-gray-50 text-gray-400 group-hover:bg-yellow-50 group-hover:text-yellow-600'} transition-colors`}>
                                <CheckCircle size={20} />
                            </div>
                        </div>
                    </div>

                    <div
                        onClick={() => handleStatusClick('WAITING_PAYMENT')}
                        className={`cursor-pointer relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg group ${selectedStatus === 'WAITING_PAYMENT' ? 'bg-orange-50 border-orange-200 ring-1 ring-orange-300' : 'bg-white border-gray-100 hover:border-orange-100'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Pagamento</p>
                                <h3 className={`text-3xl font-bold ${selectedStatus === 'WAITING_PAYMENT' ? 'text-orange-700' : 'text-gray-900'}`}>{stats.payment}</h3>
                            </div>
                            <div className={`p-2.5 rounded-xl ${selectedStatus === 'WAITING_PAYMENT' ? 'bg-orange-200 text-orange-700' : 'bg-gray-50 text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-600'} transition-colors`}>
                                <CreditCard size={20} />
                            </div>
                        </div>
                    </div>

                    <div
                        onClick={() => handleStatusClick('BINDING')}
                        className={`cursor-pointer relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg group ${selectedStatus === 'BINDING' ? 'bg-purple-50 border-purple-200 ring-1 ring-purple-300' : 'bg-white border-gray-100 hover:border-purple-100'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Encadernação</p>
                                <h3 className={`text-3xl font-bold ${selectedStatus === 'BINDING' ? 'text-purple-700' : 'text-gray-900'}`}>{stats.binding}</h3>
                            </div>
                            <div className={`p-2.5 rounded-xl ${selectedStatus === 'BINDING' ? 'bg-purple-200 text-purple-700' : 'bg-gray-50 text-gray-400 group-hover:bg-purple-50 group-hover:text-purple-600'} transition-colors`}>
                                <BookOpen size={20} />
                            </div>
                        </div>
                    </div>

                    <div
                        onClick={handleOverdueClick}
                        className={`cursor-pointer relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg group ${showOverdue ? 'bg-red-50 border-red-200 ring-1 ring-red-300' : 'bg-white border-gray-100 hover:border-red-100'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${stats.overdue > 0 ? 'text-red-600' : 'text-gray-500'}`}>Antigos</p>
                                <h3 className={`text-3xl font-bold ${showOverdue || stats.overdue > 0 ? 'text-red-700' : 'text-gray-900'}`}>{stats.overdue}</h3>
                            </div>
                            <div className={`p-2.5 rounded-xl ${showOverdue ? 'bg-red-200 text-red-700' : 'bg-gray-50 text-gray-400 group-hover:bg-red-50 group-hover:text-red-600'} transition-colors`}>
                                <AlertTriangle size={20} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- Botão Ver Todos --- */}
                <div className="flex justify-end mb-4">
                    <button
                        onClick={handleShowAll}
                        className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${selectedStatus === 'ALL' ? 'bg-gray-200 text-gray-800' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <List className="w-4 h-4" />
                        Ver Todos os Projetos
                    </button>
                </div>


                {/* --- Project Grid --- */}
                {!selectedStatus && !showOverdue ? (
                    <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
                        <LayoutGrid className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">Selecione um status acima</h3>
                        <p className="text-gray-500">Clique nos cards para ver os álbuns correspondentes.</p>
                    </div>
                ) : projectsToDisplay.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
                        <h3 className="text-lg font-medium text-gray-900">Nenhum projeto encontrado</h3>
                        <p className="text-gray-500">Não há projetos com o status selecionado.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
                        {projectsToDisplay.map((project) => (
                            <ProjectCard
                                key={project.id}
                                id={project.id}
                                clientName={project.client.name}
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
