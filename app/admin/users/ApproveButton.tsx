'use client';

import { useTransition } from 'react';
import { approveUser, revokeUser } from '../actions';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';

export function ApproveButton({ userId }: { userId: string }) {
    const [isPending, startTransition] = useTransition();

    return (
        <button
            onClick={() => startTransition(async () => { await approveUser(userId); })}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
            style={{ background: 'var(--green)', color: '#fff' }}
        >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            {isPending ? 'Aprovando...' : 'Aprovar'}
        </button>
    );
}

export function RevokeButton({ userId }: { userId: string }) {
    const [isPending, startTransition] = useTransition();

    return (
        <button
            onClick={() => startTransition(async () => { await revokeUser(userId); })}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
            style={{ background: 'var(--red-light)', color: 'var(--red)' }}
        >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
            {isPending ? 'Revogando...' : 'Revogar'}
        </button>
    );
}
