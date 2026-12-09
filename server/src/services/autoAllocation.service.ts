import { prisma } from '../config/prisma.js';

export async function autoAllocateProjectsToPanels() {
  const panels = await prisma.panel.findMany({
    include: {
      projects: true
    }
  });

  if (panels.length === 0) {
    throw new Error('No evaluation panels available. Please create panels first.');
  }

  // Find unallocated projects
  const unallocatedProjects = await prisma.project.findMany({
    where: {
      panelId: null
    },
    include: {
      student: true
    }
  });

  let allocatedCount = 0;

  for (const project of unallocatedProjects) {
    // 1. Try matching panel by category
    let targetPanel = panels.find(p => p.category.toLowerCase() === project.category.toLowerCase());

    // 2. Fallback: panel with fewest projects
    if (!targetPanel) {
      targetPanel = [...panels].sort((a, b) => a.projects.length - b.projects.length)[0];
    }

    if (targetPanel) {
      await prisma.project.update({
        where: { id: project.id },
        data: {
          panelId: targetPanel.id,
          room: targetPanel.room,
          slotTime: project.slotTime || 'Day 2 · 10:00 AM',
          status: 'Panel Allocated'
        }
      });
      targetPanel.projects.push(project as any);
      allocatedCount++;
    }
  }

  return {
    totalUnallocated: unallocatedProjects.length,
    allocatedCount,
    panelsSummary: panels.map(p => ({
      panelId: p.id,
      name: p.name,
      category: p.category,
      projectCount: p.projects.length
    }))
  };
}
