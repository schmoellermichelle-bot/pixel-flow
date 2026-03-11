import { clsx } from 'clsx';

interface StatusBadgeProps {
    status: string;
}

const statusConfig: Record<string, { label: string; color: string }> = {
    CONTRACTED: { label: 'Contratado', color: 'bg-gray-100 text-gray-800' },
    DESIGN: { label: 'Em Design', color: 'bg-blue-100 text-blue-800' },
    WAITING_APPROVAL: { label: 'Aguardando Aprovação', color: 'bg-yellow-100 text-yellow-800' },
    BINDING: { label: 'Encadernação', color: 'bg-purple-100 text-purple-800' },
    DELIVERED: { label: 'Entregue', color: 'bg-green-100 text-green-800' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
    const config = statusConfig[status] || { label: status, color: 'bg-gray-100 text-gray-800' };

    return (
        <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-medium', config.color)}>
            {config.label}
        </span>
    );
}
