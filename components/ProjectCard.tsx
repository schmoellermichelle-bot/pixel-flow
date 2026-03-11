import Link from 'next/link';
import { StatusBadge } from './StatusBadge';
import { Calendar } from 'lucide-react';

interface ProjectCardProps {
    id: string;
    clientName: string;
    secondaryName?: string;
    albumType: string;
    eventDate: string;
    status: string;
}

export function ProjectCard({ id, clientName, secondaryName, albumType, eventDate, status }: ProjectCardProps) {
    const date = new Date(eventDate).toLocaleDateString('pt-BR', {
        day: '2-digit', month: 'short', year: 'numeric'
    });

    return (
        <Link href={`/projects/${id}`} className="block group animate-fade-up">
            <div
                className="h-full rounded-2xl p-5 transition-all duration-200 card-hover"
                style={{
                    background: 'var(--surface)',
                    border: '1.5px solid var(--border)',
                }}
            >
                {/* Top row */}
                <div className="flex items-start justify-between gap-3 mb-4">
                    <span
                        className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-lg"
                        style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}
                    >
                        {albumType}
                    </span>
                    <StatusBadge status={status} />
                </div>

                {/* Client name */}
                <div className="mb-4">
                    <h3
                        className="font-display text-xl font-semibold leading-tight group-hover:opacity-70 transition-opacity"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        {clientName}
                        {secondaryName && (
                            <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                                {' '}& {secondaryName}
                            </span>
                        )}
                    </h3>
                </div>

                {/* Footer */}
                <div
                    className="flex items-center gap-1.5 pt-4 text-xs font-medium"
                    style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}
                >
                    <Calendar className="w-3.5 h-3.5" />
                    {date}
                </div>
            </div>
        </Link>
    );
}
