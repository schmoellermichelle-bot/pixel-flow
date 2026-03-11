'use client';

import { useTransition } from 'react';
import { approveUser } from '../actions';
import { CheckCircle, Loader2 } from 'lucide-react';

export function ApproveButton({ userId }: { userId: string }) {
    const [isPending, startTransition] = useTransition();

    return (
        <button
            onClick={() => {
                startTransition(async () => {
                    await approveUser(userId);
                });
            }}
            disabled={isPending}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
            title="Aprovar usuário"
        >
            {isPending ? (
                <Loader2 className="-ml-0.5 mr-2 h-4 w-4 animate-spin" />
            ) : (
                <CheckCircle className="-ml-0.5 mr-2 h-4 w-4" />
            )}
            {isPending ? 'Aprovando...' : 'Aprovar'}
        </button>
    );
}
