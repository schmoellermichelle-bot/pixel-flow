interface StatusBadgeProps {
    status: string;
    size?: 'sm' | 'md';
}

const statusConfig: Record<string, { label: string; color: string; bg: string; dot: string }> = {
    CONTRACTED:       { label: 'Contratado',          color: '#6B6560', bg: '#F0EDE8', dot: '#9E9890' },
    DESIGN:           { label: 'Em Design',            color: '#3B6FD4', bg: '#EBF1FB', dot: '#3B6FD4' },
    WAITING_APPROVAL: { label: 'Aguardando Aprovação', color: '#C47B15', bg: '#FEF3E2', dot: '#C47B15' },
    APPROVED:         { label: 'Aprovado',             color: '#2D7A5F', bg: '#E8F5EF', dot: '#2D7A5F' },
    WAITING_PAYMENT:  { label: 'Aguardando Pagamento', color: '#C06B2A', bg: '#FEF0E6', dot: '#C06B2A' },
    BINDING:          { label: 'Encadernação',         color: '#6C4FA3', bg: '#F0EBFA', dot: '#6C4FA3' },
    DELIVERED:        { label: 'Entregue',             color: '#1A7A4A', bg: '#E0F5EC', dot: '#1A7A4A' },
    CANCELLED:        { label: 'Cancelado',            color: '#C0392B', bg: '#FDECEA', dot: '#C0392B' },
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
    const config = statusConfig[status] || { label: status, color: '#6B6560', bg: '#F0EDE8', dot: '#9E9890' };

    return (
        <span
            className="inline-flex items-center gap-1.5 font-medium rounded-full whitespace-nowrap"
            style={{
                background: config.bg,
                color: config.color,
                fontSize: size === 'sm' ? '11px' : '12px',
                padding: size === 'sm' ? '3px 10px' : '4px 12px',
                letterSpacing: '0.01em',
            }}
        >
            <span
                className="rounded-full flex-shrink-0"
                style={{ width: 6, height: 6, background: config.dot }}
            />
            {config.label}
        </span>
    );
}
