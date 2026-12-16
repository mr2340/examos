const prisma = require('../config/db');
const { GoogleGenAI } = require('@google/genai');

// Ensure you have GEMINI_API_KEY set in your environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

exports.generateBattlePlan = async (req, res) => {
  const { examId } = req.body;
  const userId = req.user.id; // From protect middleware

  try {
    // 1. Fetch Exam Metadata & Connected Instructional Materials
    const exam = await prisma.academicExam.findUnique({
      where: { id: examId },
      include: { user: true }
    });

    const materials = await prisma.courseMaterial.findMany({
      where: { userId, materialType: 'PAST_QUESTION' }
    });

    if (!exam || materials.length === 0) {
      return res.status(404).json({ error: 'Incomplete exam metadata or materials context.' });
    }

    // Combine extracted text references for AI analysis
    const trackingContext = materials.map(m => m.extractedText).join('\n\n');

    // 2. Call AI Context Pipeline 
    const aiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Analyze the following past questions and notes context for higher education course code ${exam.courseCode}:
        "${trackingContext}"

        Your output must be a strict JSON array representing high-probability recurring themes. Follow this exact format:
        [
          {
            "conceptTag": "Concept Title",
            "priorityLevel": "CRITICAL",
            "frequencyWeight": 0.85,
            "missionTitle": "Operational Mission Target Title",
            "summaryBrief": "A highly functional crash-course focus summary tailored for rapid learning.",
            "allocatedHours": 2
          }
        ]
      `,
    });

    // Clean up potential markdown wrapper from response
    let rawText = aiResponse.text || "";
    const jsonMatch = rawText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      rawText = jsonMatch[0];
    }
    const patternsArray = JSON.parse(rawText);

    // 3. Write Data via Atomic Prisma Transaction Loop
    await prisma.$transaction(
      patternsArray.map((pattern, idx) => {
        return prisma.examPattern.create({
          data: {
            examId: exam.id,
            conceptTag: pattern.conceptTag,
            priorityLevel: pattern.priorityLevel,
            frequencyWeight: pattern.frequencyWeight,
            missions: {
              create: {
                examId: exam.id,
                title: pattern.missionTitle,
                summaryBrief: pattern.summaryBrief,
                allocatedHours: pattern.allocatedHours,
                sequenceOrder: idx + 1,
                isUnlocked: idx === 0 // Unlock the first step by default
              }
            }
          }
        });
      })
    );

    return res.status(200).json({ status: 'success', message: 'Dynamic Battle Plan initialized.' });
  } catch (error) {
    console.error('Pipeline Processing Failure:', error);
    return res.status(500).json({ error: 'Internal processing failure inside AI calculation node.' });
  }
};
