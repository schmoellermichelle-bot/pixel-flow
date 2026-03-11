'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

export async function authenticate(
    prevState: string | undefined,
    formData: FormData,
) {
    try {
        await signIn('credentials', formData);
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case 'CredentialsSignin':
                    return 'Invalid credentials.';
                default:
                    return 'Something went wrong.';
            }
        }
        throw error;
    }
}

const RegisterSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
});

export async function register(prevState: string | undefined, formData: FormData) {
    const data = Object.fromEntries(formData.entries());
    const parsed = RegisterSchema.safeParse(data);

    if (!parsed.success) {
        return 'Invalid fields';
    }

    const { name, email, password } = parsed.data;

    try {
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return 'Email already in use.';
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });

        // Setup default data for new users? OR just leave empty.
        // For now, easy return.
    } catch (error) {
        console.error('Registration error:', error);
        return 'Failed to register user.';
    }


    // Redirect happens in the client or we can redirect here
    // But since we want to login immediately or show success, let's just return success
    // actually we can't redirect easily from inside a try/catch without throwing NextRedirect
}

const UpdateProfileSchema = z.object({
    name: z.string().min(2),
    password: z.string().min(6).optional().or(z.literal('')),
});

export async function updateProfile(prevState: string | undefined, formData: FormData) {
    const session = await import('@/auth').then(m => m.auth());

    if (!session?.user?.email) {
        return 'Unauthorized';
    }

    const data = Object.fromEntries(formData.entries());
    const parsed = UpdateProfileSchema.safeParse(data);

    if (!parsed.success) {
        return 'Invalid fields';
    }

    const { name, password } = parsed.data;

    try {
        const updateData: any = { name };

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        await prisma.user.update({
            where: { email: session.user.email },
            data: updateData
        });

        return 'Profile updated successfully!';
    } catch (error) {
        console.error('Profile update error:', error);
        return 'Failed to update profile.';
    }
}
