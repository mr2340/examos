const prisma = require('../config/db');

/**
 * Runs the Daily ExamOS Focus Generation for all active workspaces.
 * This is meant to be called by a reliable task scheduler (e.g., BullMQ Repeatable Job).
 */
const generateDailyFeed = async () => {
  console.log('[Daily Feed] Running ExamOS Focus Generation for all active workspaces...');
  try {
    const workspaces = await prisma.examWorkspace.findMany({
      include: { 
        topicMasteries: { include: { topic: true } }
      }
    });

    for (const workspace of workspaces) {
      const weakTopics = workspace.topicMasteries
        .filter(tm => tm.topic)
        .sort((a, b) => a.masteryScore - b.masteryScore)
        .slice(0, 3);
      
      if (weakTopics.length === 0) continue;

      const today = new Date();
      today.setHours(9, 0, 0, 0);

      for (let i = 0; i < weakTopics.length; i++) {
        const tm = weakTopics[i];
        const type = i === 0 ? 'quiz' : (i === 1 ? 'flashcard' : 'summary');
        
        await prisma.studyPlanItem.create({
          data: {
            workspaceId: workspace.id,
            topicId: tm.topicId,
            title: `Daily Focus: ${tm.topic.name}`,
            description: `Targeting weak areas based on your recent mastery scores (${tm.masteryScore}%).`,
            itemType: type,
            scheduledFor: today,
            priority: 'high',
            status: 'pending',
            estimatedMinutes: 20
          }
        });
      }
      console.log(`[Daily Feed] Generated daily focus tasks for Workspace: ${workspace.id}`);
    }
  } catch (err) {
    console.error('[Daily Feed] Error generating daily feed:', err.message);
  }
};

module.exports = {
  generateDailyFeed
};
