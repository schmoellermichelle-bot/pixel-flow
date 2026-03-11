import Link from 'next/link';
import { StatusBadge } from './StatusBadge';
import { Calendar, User } from 'lucide-react';

interface ProjectCardProps {
    id: string;
    clientName: string;
    albumType: string;
    eventDate: string; // ISO string
    status: string;
}

export function ProjectCard({ id, clientName, albumType, eventDate, status }: ProjectCardProps) {
    const date = new Date(eventDate).toLocaleDateString('pt-BR');

    return (
        <Link href={`/projects/${id}`} className="block group">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 pr-4">
                        <span className="inline-block px-2.5 py-1 text-xs font-semibold tracking-wide text-gray-500 bg-gray-50 rounded-md mb-2.5 uppercase">
                            {albumType}
                        </span>
                        <h3 className="font-bold text-xl text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                            {clientName}
                        </h3>
                    </div>
                    <div className="flex-shrink-0">
                        <StatusBadge status={status} />
                    </div>
                </div>

                <div className="flex items-center text-sm text-gray-500 pt-4 border-t border-gray-50 mt-auto">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>{date}</span>
                </div>
            </div>
        </Link>
    );
}
