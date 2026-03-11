'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

export async function approveUser(userId: string) {
    const session = await auth();

    // Check if user is admin
    // @ts-ignore
    if (session?.user?.role !== 'ADMIN') {
        throw new Error('Unauthorized');
    }

    await prisma.user.update({
        where: { id: userId },
        data: { approved: true },
    });

    revalidatePath('/admin/users');
}

export async function revokeUser(userId: string) {
    const session = await auth();

    // @ts-ignore
    if (session?.user?.role !== 'ADMIN') {
        throw new Error('Unauthorized');
    }

    await prisma.user.update({
        where: { id: userId },
        data: { approved: false },
    });

    revalidatePath('/admin/users');
}
