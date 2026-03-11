import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const data = await request.formData();
        const file: File | null = data.get('file') as unknown as File;
        const projectId = data.get('projectId') as string;

        if (!file || !projectId) {
            return NextResponse.json({ success: false, error: 'Arquivo ou Projeto não informado' }, { status: 400 });
        }

        // Verify project ownership
        const project = await prisma.albumProject.findFirst({
            where: {
                id: projectId,
                userId: session.user.id
            }
        });

        if (!project) {
            return NextResponse.json({ success: false, error: 'Projeto não encontrado ou acesso negado' }, { status: 403 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Create unique filename
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        const filename = `${uniqueSuffix}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

        // Ensure directory exists
        const uploadDir = join(process.cwd(), 'public', 'uploads', projectId);
        await mkdir(uploadDir, { recursive: true });

        // Save file
        const path = join(uploadDir, filename);
        await writeFile(path, buffer);

        // Save to DB
        const projectFile = await prisma.projectFile.create({
            data: {
                projectId,
                filename: file.name,
                url: `/uploads/${projectId}/${filename}`,
                size: file.size,
            },
        });

        return NextResponse.json({ success: true, file: projectFile });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ success: false, error: 'Erro ao salvar arquivo' }, { status: 500 });
    }
}
