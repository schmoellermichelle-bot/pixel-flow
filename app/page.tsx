import prisma from '@/lib/prisma';
import { AlbumProject, Client, AlbumType } from '@prisma/client';
import { DashboardClient } from './components/DashboardClient';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

type ProjectWithClient = AlbumProject & {
  client: Client;
  albumType: AlbumType;
};

export default async function Home() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  // Restricted admin only sees the administrative portion
  if (session.user.email === 'admin@pixel.com') {
    redirect('/admin/users');
  }

  // 1. Fetch projects for the logged-in user
  let projects = await prisma.albumProject.findMany({
    where: {
      userId: session.user.id
    },
    include: {
      client: true,
      albumType: true,
      user: true, // Fetch user to check ownership if needed
    },
    orderBy: {
      updatedAt: 'desc',
    },
  });

  // 2. Status Automation: Check for "CONTRACTED" projects older than 30 days from event
  const today = new Date();
  const projectsToUpdate = [];

  for (const project of projects) {
    if (project.status === 'CONTRACTED' && project.client.eventDate) {
      const eventDate = new Date(project.client.eventDate);
      const diffTime = Math.abs(today.getTime() - eventDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Note: We check if today is *after* event date + 30 days.
      // If eventDate is in the future, diffDays is positive but we need to check direction.
      // Actually, let's just compare dates.
      const targetDate = new Date(eventDate);
      targetDate.setDate(targetDate.getDate() + 30);

      if (today > targetDate) {
        projectsToUpdate.push(project.id);
      }
    }
  }

  // 3. Perform updates if needed
  if (projectsToUpdate.length > 0) {
    await prisma.albumProject.updateMany({
      where: {
        id: { in: projectsToUpdate },
        userId: session.user.id // Security check
      },
      data: {
        status: 'DESIGN'
      }
    });

    // Re-fetch to show updated status immediately
    projects = await prisma.albumProject.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        client: true,
        albumType: true,
        user: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  return <DashboardClient projects={projects as unknown as ProjectWithClient[]} user={session.user} />;
}
