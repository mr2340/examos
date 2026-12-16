const prisma = require('../config/db');
const axios = require('axios');

// Get Puter token
const puterToken = process.env.PUTER_AUTH_TOKEN || process.env.GEMINI_API_KEY;

const { GoogleGenAI } = require('@google/genai');

// --- Helper function to send requests to Gemini ---
async function puterChat(prompt, options = {}) {
  const temperature = options.temperature !== undefined ? options.temperature : 0.7;

  // Dynamically collect all available keys from environment variables
  const keys = Object.keys(process.env)
    .filter(key => key.startsWith('GEMINI_API_KEY') && process.env[key])
    .map(key => process.env[key]);
    
  // Add old defaults just in case they are set and not in the list
  if (process.env.GOOGLE_API_KEY && !keys.includes(process.env.GOOGLE_API_KEY)) {
    keys.push(process.env.GOOGLE_API_KEY);
  }

  if (keys.length === 0 && !process.env.OPENROUTER_API_KEY) {
    throw new Error("No Gemini or OpenRouter API keys found in environment variables.");
  }



  let lastError = null;

  // Loop through all collected keys until one succeeds
  for (let i = 0; i < keys.length; i++) {
    const apiKey = keys[i];
    try {
      if (i > 0) console.log(`[AI] Retrying with API Key #${i + 1}...`);
      const ai = new GoogleGenAI({ apiKey }); 
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { temperature: temperature }
      });
      return response.text;
    } catch (err) {
      console.error(`[AI] API Key #${i + 1} failed:`, err.message);
      lastError = err;
      // If it's the last key, break out and throw
      if (i === keys.length - 1) break;
      // Otherwise, wait 1 second before trying the next key
      await new Promise(res => setTimeout(res, 1000));
    }
  }

  throw new Error(`All ${keys.length} Gemini API keys failed. Last error: ${lastError?.message}`);
}

// --- Streamlined Schema for Generation (Saves huge token overhead) ---
// A heavily optimized, minified schema outline to save input tokens
const COURSE_SCHEMA = `{
  "courseTitle": "Title",
  "modules": [
    {
      "moduleId": "mod_1",
      "moduleTitle": "Title",
      "lessons": [
        {
          "lessonId": "les_1_1",
          "lessonTitle": "Title",
          "iconName": "Code",
          "readingTimeMinutes": 5,
          "keyTakeaways": ["String"],
          "flashcards": [{ "term": "String", "definition": "String" }],
          "codeFile": "string.js",
          "codeBoilerplate": "String",
          "practicalChallenge": "Markdown String",
          "youtubeSearchTerms": ["String"],
          "furtherReading": [{ "title": "String", "url": "String" }],
          "quiz": [{ "question": "String", "options": ["A"], "correctAnswerIndex": 0, "explanation": "String" }]
        }
      ]
    }
  ]
}`;

// --- Layer 1: Gemini Request Handlers ---

// Dedicated JSON generator
async function callGeminiJSON(prompt, retries = 2) {
  for (let i = 0; i < retries; i++) {
    try {
      const content = await puterChat(prompt, {
        model: 'gemini-2.5-flash',
        temperature: 0.2 // Lower temp ensures strict adherence to JSON schema
      });

      let cleanContent = content;
      const jsonStart = cleanContent.indexOf('{');
      const jsonEnd = cleanContent.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        cleanContent = cleanContent.substring(jsonStart, jsonEnd + 1);
      }
      return JSON.parse(cleanContent);
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(res => setTimeout(res, 4000 * (i + 1)));
    }
  }
}

// Dedicated Plain Text generator (Fixes the askTutor bug)
async function callGeminiText(prompt, retries = 2) {
  for (let i = 0; i < retries; i++) {
    try {
      return await puterChat(prompt, {
        model: 'gemini-2.5-flash'
      });
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(res => setTimeout(res, 4000 * (i + 1))); // Wait and retry
    }
  }
}

// --- Database Helper ---
async function saveCourseToDb(userId, topic, courseData, scheduleParams = {}) {
  return prisma.generatedCourse.create({
    data: {
      userId,
      topic,
      fullContent: courseData,
      scheduleFrequency: scheduleParams.scheduleFrequency || null,
      scheduleDays: scheduleParams.scheduleDays || null,
      scheduleTime: scheduleParams.scheduleTime || null,
      steps: {
        create: courseData.modules.flatMap((m, mi) =>
          m.lessons.map((l, li) => ({
            title: l.lessonTitle,
            content: `## ${l.lessonTitle}\n\nWelcome to this lesson! Click the "Generate Deep Dive Study Materials" button to populate this with deep, comprehensive 800+ word AI content.`, // Default state
            icon: l.iconName || 'BookOpen',
            sequenceNumber: (mi * 10) + li
          }))
        )
      }
    },
    include: {
      steps: { orderBy: { sequenceNumber: 'asc' } }
    }
  });
}

// @desc     Generate a structural course shell using Gemini AI
// @route    POST /api/ai/generate
// @access   Private (Student)
exports.generateCourse = async (req, res) => {
  const { topic, scheduleFrequency, scheduleDays, scheduleTime } = req.body;
  const userId = req.user.id;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ message: 'Please provide a topic to generate.' });
  }

  const cleanTopic = topic.trim();

  // ─── Step 1: Scan database for an existing matching course ───────────────
  console.log(`[AI] Scanning database for existing course on: "${cleanTopic}"`);

  let existingCourse = null;
  try {
    // Look across ALL users for a course on the same topic (case-insensitive)
    const candidates = await prisma.generatedCourse.findMany({
      where: {
        topic: { contains: cleanTopic.split(' ').slice(0, 3).join(' ') },
        fullContent: { not: null }
      },
      include: { steps: { orderBy: { sequenceNumber: 'asc' } } },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    // Find the best match by checking if topics overlap significantly
    const lowerTopic = cleanTopic.toLowerCase();
    existingCourse = candidates.find(c => {
      const t = c.topic.toLowerCase();
      return t.includes(lowerTopic) || lowerTopic.includes(t) ||
             t.split(' ').filter(w => w.length > 3).some(w => lowerTopic.includes(w));
    }) || null;
  } catch (dbErr) {
    console.warn('[AI] DB scan failed, proceeding with full generation:', dbErr.message);
  }

  // ─── Step 2a: Cache HIT — personalise and clone the existing course ───────
  if (existingCourse) {
    console.log(`[AI] Cache HIT: Found existing course "${existingCourse.topic}" — personalising for user...`);
    try {
      // Get user's profile for personalisation context
      const userProfile = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, skillLevel: true, learningGoals: true }
      });

      const skillLevel   = userProfile?.skillLevel || 'Intermediate';
      const goals        = userProfile?.learningGoals ? JSON.stringify(userProfile.learningGoals) : 'General mastery';
      const baseContent  = existingCourse.fullContent;

      // Lightweight AI personalisation prompt (much faster than full generation)
      const personalisePrompt = `You are an expert instructional designer. You have been given an existing course structure on "${existingCourse.topic}".
The student requesting this course has:
- Skill Level: ${skillLevel}
- Learning Goals: ${goals}
- Requested Topic: "${cleanTopic}"

Your task: Take the existing course JSON below and make TARGETED tweaks to personalise it:
1. Adjust the courseTitle to reflect the student's specific request: "${cleanTopic}"
2. Re-order or re-title modules/lessons to align with the student's skill level
3. If skill level is Beginner, simplify module titles and add more foundational lessons
4. If skill level is Advanced, remove basic modules and add advanced/expert topics
5. Keep the same overall JSON schema — do NOT change the structure, only adjust titles and descriptions

Existing course JSON:
${JSON.stringify(baseContent, null, 2)}

Return ONLY valid JSON matching the original schema. Do not add commentary.`;

      let personalisedContent = baseContent; // fallback = use as-is
      try {
        personalisedContent = await callGeminiJSON(personalisePrompt);
      } catch (personaliseErr) {
        console.warn('[AI] Personalisation failed, using cached content as-is:', personaliseErr.message);
      }

      // Save a fresh copy for this user
      const saved = await saveCourseToDb(userId, cleanTopic, personalisedContent, { scheduleFrequency, scheduleDays, scheduleTime });

      const { notifyUser } = require('../utils/socketManager');
      notifyUser(userId, 'course_ready', { topic: cleanTopic, courseId: saved.id, cached: true });

      if (req.user?.email) {
        const sendEmail = require('../utils/sendEmail');
        const { courseGeneratedEmail } = require('../utils/emailTemplates');
        sendEmail({
          email: req.user.email,
          subject: '🧠 AI Course Ready!',
          message: `Hi ${req.user.name}, your course on "${cleanTopic}" is ready!`,
          html: courseGeneratedEmail(req.user.name, cleanTopic)
        }).catch(err => console.error('[AI] Email error:', err));
      }

      return res.status(201).json({
        status: 'success',
        data: { course: saved, isAI: true, fromCache: true }
      });
    } catch (cloneErr) {
      console.error('[AI] Personalisation/clone failed, falling back to full generation:', cloneErr.message);
      // Fall through to full AI generation below
    }
  }

  // ─── Step 2b: Cache MISS — Full AI generation ─────────────────────────────
  console.log(`[AI] Cache MISS: Generating fresh course for "${cleanTopic}"...`);

  const geminiPrompt = `You are a world-class technical instructor building a professional course structure about "${cleanTopic}".
Generate a structured, cohesive multi-module blueprint matching the JSON schema exactly.

Format your response as a strict JSON object matching this schema EXACTLY:
${COURSE_SCHEMA}

Additional rules:
- You MUST generate EXACTLY 7-8 structured learning modules outlining the engineering roadmap.
- Provide 1 or 2 core lessons per module.
- Keep the quizzes (exactly 3 per lesson) and flashcards (exactly 4 per lesson) structured but brief.
- DO NOT generate the full 800-word explanations inside the JSON fields right now. Keep descriptions clean and concise.

Valid iconName values: "Code", "Terminal", "Cpu", "Database", "Shield", "Layers", "Globe", "Activity", "BookOpen", "HelpCircle", "Zap", "Award"`;

  try {
    const courseData = await callGeminiJSON(geminiPrompt);
    const saved = await saveCourseToDb(userId, cleanTopic, courseData, { scheduleFrequency, scheduleDays, scheduleTime });

    const { notifyUser } = require('../utils/socketManager');
    notifyUser(userId, 'course_ready', { topic: cleanTopic, courseId: saved.id });

    if (req.user?.email) {
      const sendEmail = require('../utils/sendEmail');
      const { courseGeneratedEmail } = require('../utils/emailTemplates');
      sendEmail({
        email: req.user.email,
        subject: '🧠 AI Course Ready!',
        message: `Hi ${req.user.name},\n\nYour course on "${cleanTopic}" is ready! Log in to your portal to start.`,
        html: courseGeneratedEmail(req.user.name, cleanTopic)
      }).catch(err => console.error('Failed to send course generation email:', err));
    }

    return res.status(201).json({
      status: 'success',
      data: { course: saved, isAI: true, fromCache: false }
    });
  } catch (aiErr) {
    console.error(`[AI] Generation Failed:`, aiErr.message);
    if (aiErr.message.includes('429') || aiErr.message.toLowerCase().includes('quota')) {
      return res.status(429).json({
        message: 'AI capacity reached. Please try again in 1-2 minutes.'
      });
    }
    return res.status(503).json({ message: 'Error creating your course outline.', error: aiErr.message });
  }
};

// @desc     Lazy-load / Deep generation for a specific lesson content on demand
// @route    POST /api/ai/lessons/generate-content
// @access   Private (Student)
exports.generateLessonTheory = async (req, res) => {
  const { stepId, lessonTitle, topic } = req.body;
  
  console.log('[AI] generateLessonTheory req.body:', req.body);

  if (!stepId || (!lessonTitle && !topic)) {
    return res.status(400).json({ message: 'Missing required lesson data parameters.', received: req.body });
  }

  const deepDivePrompt = `You are an elite technical instructor at GHDcodes Academy.
Write an extremely detailed, professional, long-form markdown masterclass explanation for the lesson: "${lessonTitle}" inside the broader course context of "${topic || 'Software Development'}".

Requirements:
- Your response must be an absolute minimum of 800 words.
- Use explicit markdown hierarchy (##, ###), bold expressions, clean tables where appropriate, and multi-layered code blocks.
- Cover: 1. Core Architectural Concepts, 2. Deep Under-The-Hood Mechanics, 3. Production Best Practices, 4. Critical Engineering Pitfalls.
- Write raw markdown directly. No JSON wrappers.`;

  try {
    const richTheoryMarkdown = await callGeminiText(deepDivePrompt);

    let updatedStep = { id: stepId, content: richTheoryMarkdown };

    try {
      updatedStep = await prisma.generatedStep.update({
        where: { id: stepId },
        data: { content: richTheoryMarkdown }
      });
    } catch (dbErr) {
      console.warn(`[AI] Could not update step in DB (might be local-only ID: ${stepId}):`, dbErr.message);
    }

    return res.status(200).json({ status: 'success', data: { step: updatedStep } });
  } catch (err) {
    console.error("[AI] Deep dive generation failed:", err);
    return res.status(500).json({ message: "Could not generate long-form content.", error: err.message });
  }
};

// @desc     Ask the AI Tutor a question
// @route    POST /api/ai/tutor
// @access   Private (Student)
exports.askTutor = async (req, res) => {
  try {
    const { question, context } = req.body;

    if (!question) {
      return res.status(400).json({ message: 'Please provide a question.' });
    }

    const userProfile = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { learningGoals: true, skillLevel: true, bio: true }
    });

    const userContext = `
Student Profile Details:
- Skill Level: ${userProfile?.skillLevel || 'Unknown'}
- Learning Goals: ${userProfile?.learningGoals ? JSON.stringify(userProfile.learningGoals) : 'Not specified'}
- Background Bio: ${userProfile?.bio || 'Not specified'}
Please adapt your teaching style, analogies, and code complexity to perfectly match this student's skill level and goals.`;

    const prompt = `You are a friendly, expert AI tutor for a premium e-learning platform called GHDcodes Academy.
A student has asked the following question: "${question}"
    
Here is the context of what they are currently learning:
${context || 'No specific context provided.'}
${userContext}
    
Provide a clear, encouraging, and highly educational response. Format with markdown if necessary. Keep it under 250 words unless they ask for code.`;

    // FIXED: Now calls callGeminiText instead of trying to parse JSON
    const responseText = await callGeminiText(prompt);

    return res.status(200).json({
      status: 'success',
      data: { answer: responseText || "I'm sorry, I couldn't process that right now." }
    });
  } catch (err) {
    console.error('[AI] askTutor error:', err);
    return res.status(500).json({ message: 'Tutor is unavailable.', error: err.message });
  }
};

// @desc    Tutor Chat with Memory
// @route   POST /api/ai/tutor-chat
// @access  Private (Student)
exports.askTutorChat = async (req, res) => {
  try {
    const { message, history, context } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    const userProfile = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { learningGoals: true, skillLevel: true, bio: true }
    });

    const userContext = `
Student Profile Details:
- Skill Level: ${userProfile?.skillLevel || 'Unknown'}
- Learning Goals: ${userProfile?.learningGoals ? JSON.stringify(userProfile.learningGoals) : 'Not specified'}
- Background Bio: ${userProfile?.bio || 'Not specified'}
Adapt your conversational tone, coding examples, and depth of explanation to perfectly match this student's skill level and goals.`;

    // Convert history into a string
    const historyText = history ? history.map(h => `${h.role === 'ai' ? 'Tutor' : 'Student'}: ${h.text}`).join('\n') : '';

    const prompt = `You are a highly intelligent, encouraging, and expert AI programming and tech tutor for GHD Academy.
Context of what the student is currently learning:
${context}
${userContext}

Here is the conversation history:
${historyText}

Student: ${message}
Tutor:`;

    const answer = await callGeminiText(prompt);

    return res.status(200).json({
      status: 'success',
      data: { answer }
    });
  } catch (err) {
    console.error('[AI] askTutorChat error:', err);
    return res.status(500).json({ message: 'Tutor is unavailable.', error: err.message });
  }
};

// @desc    Generate a new quiz dynamically
// @route   POST /api/ai/generate-quiz
// @access  Private (Student)
exports.generateQuiz = async (req, res) => {
  try {
    const { theory, lessonTitle } = req.body;
    if (!theory) return res.status(400).json({ message: 'Lesson theory is required.' });

    const prompt = `Based on the following lesson theory titled "${lessonTitle}", generate a rigorous 4-question multiple-choice quiz.
Output EXACTLY a valid JSON array of 4 objects. No markdown formatting outside the JSON array.
Schema for each object: { "question": "string", "options": ["A", "B", "C", "D"], "correctAnswerIndex": integer(0-3), "explanation": "string explaining why" }

Theory:
${theory.substring(0, 3000)}`;

    const generatedQuiz = await callGeminiJSON(prompt);

    return res.status(200).json({
      status: 'success',
      data: { quiz: generatedQuiz }
    });
  } catch (err) {
    console.error('[AI] generateQuiz error:', err);
    return res.status(500).json({ message: 'Failed to generate quiz.', error: err.message });
  }
};

// @desc    Generate flashcards dynamically
// @route   POST /api/ai/generate-flashcards
// @access  Private (Student)
exports.generateFlashcards = async (req, res) => {
  try {
    const { theory, lessonTitle } = req.body;
    if (!theory) return res.status(400).json({ message: 'Lesson theory is required.' });

    const prompt = `Based on the following lesson theory titled "${lessonTitle}", generate 5 to 10 highly effective study flashcards covering the key terms and concepts.
Output EXACTLY a valid JSON array of objects. No markdown formatting outside the JSON array.
Schema for each object: { "term": "string (the front)", "definition": "string (the back/explanation)" }

Theory:
${theory.substring(0, 3000)}`;

    const generatedFlashcards = await callGeminiJSON(prompt);

    return res.status(200).json({
      status: 'success',
      data: { flashcards: generatedFlashcards }
    });
  } catch (err) {
    console.error('[AI] generateFlashcards error:', err);
    return res.status(500).json({ message: 'Failed to generate flashcards.', error: err.message });
  }
};
// @desc    Get user's generated courses
// @route   GET /api/ai/courses
// @access  Private (Student)
exports.getGeneratedCourses = async (req, res) => {
  try {
    const courses = await prisma.generatedCourse.findMany({
      where: { userId: req.user.id },
      include: { steps: { orderBy: { sequenceNumber: 'asc' } } },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ status: 'success', data: { courses } });
  } catch (err) {
    console.error('[AI] getGeneratedCourses error:', err.message);
    res.status(200).json({ status: 'success', data: { courses: [] } });
  }
};

// @desc    Extend a custom course by generating a new module
// @route   POST /api/ai/extend
// @access  Private (Student)
exports.extendCourse = async (req, res) => {
  const { courseId } = req.body;
  const userId = req.user.id;

  if (!courseId) {
    return res.status(400).json({ message: 'Please provide a courseId to extend.' });
  }

  let course;
  try {
    course = await prisma.generatedCourse.findUnique({ where: { id: courseId, userId } });
  } catch (findErr) {
    return res.status(500).json({ message: 'Database lookup failed.', error: findErr.message });
  }

  if (!course || !course.fullContent || !course.fullContent.modules) {
    return res.status(404).json({ message: 'Course not found or has an unsupported format.' });
  }

  const currentModules = course.fullContent.modules;
  const nextNum = currentModules.length + 1;
  const lastModule = currentModules[currentModules.length - 1];

  let newModule = null;

  try {
    const extendPrompt = `You are a world-class technical instructor. The student is taking a professional course about "${course.topic}".
They have just finished module: "${lastModule.moduleTitle}".

Generate EXACTLY ONE new advanced module to continue their journey. It must follow the SAME detailed schema:
${COURSE_SCHEMA.replace('"mod_1"', `"mod_${nextNum}"`).replace('"les_1_1"', `"les_${nextNum}_1"`)}

Rules:
- moduleId must be "mod_${nextNum}"
- Make it significantly more advanced than previous modules. If extending after module 5, this should be like "Part 2" with more real-world guides, architectures, and practical deployments.
- Theory must be at least 800 words of rich markdown
- Include 6 flashcards and exactly 4 quiz questions
- Return ONLY the single module JSON object, not the whole course
- No markdown fences, no extra text`;

    const rawResponse = await puterChat(extendPrompt, { model: 'gemini-3.5-flash', temperature: 0.2 });
    let cleanContent = rawResponse;
    const jsonStart = cleanContent.indexOf('{');
    const jsonEnd = cleanContent.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      cleanContent = cleanContent.substring(jsonStart, jsonEnd + 1);
    }
    newModule = JSON.parse(cleanContent);
    if (!newModule || !newModule.lessons) throw new Error('Invalid extension shape');
    console.log(`[AI] ✨ Extended course ${courseId} with module ${nextNum}`);
  } catch (aiErr) {
    console.warn(`[AI] Extend failed (${aiErr.message}) -> mock module`);
    // Fallback Mock module creation
    newModule = {
      moduleId: `mod_${nextNum}`,
      moduleTitle: `Module ${nextNum}: Advanced ${course.topic} Engineering`,
      lessons: [
        {
          lessonId: `les_${nextNum}_1`,
          lessonTitle: `Scaling and Optimizing ${course.topic}`,
          iconName: 'Cpu',
          readingTimeMinutes: 10,
          keyTakeaways: ["Understand key scalability bottlenecks", "Implement robust caching mechanism"],
          flashcards: [{ term: "Scale-out", definition: "Adding more nodes to a system" }],
          codeFile: "scale.js",
          codeBoilerplate: "// Scaling example",
          practicalChallenge: "Design a scaling blueprint.",
          youtubeSearchTerms: [`${course.topic} scaling`],
          furtherReading: [{ title: "Scaling Guide", url: "https://example.com" }],
          quiz: [{ question: "What is horizontal scaling?", options: ["Add resources to a single node", "Add more nodes"], correctAnswerIndex: 1, explanation: "Horizontal scaling adds more instances." }]
        }
      ]
    };
  }

  const updatedContent = { ...course.fullContent, modules: [...currentModules, newModule] };

  try {
    // Update course fullContent JSON
    await prisma.generatedCourse.update({
      where: { id: courseId },
      data: { fullContent: updatedContent }
    });

    // Create steps for the newly extended module lessons in the database
    if (newModule.lessons && newModule.lessons.length > 0) {
      await prisma.generatedStep.createMany({
        data: newModule.lessons.map((l, li) => ({
          generatedCourseId: courseId,
          title: l.lessonTitle,
          content: l.theory || `## ${l.lessonTitle}\n\nWelcome to this lesson! Click the "Generate Deep Dive Study Materials" button to populate this with deep, comprehensive 800+ word AI content.`,
          icon: l.iconName || 'BookOpen',
          sequenceNumber: (nextNum * 10) + li
        }))
      });
    }

    // Retrieve the fully updated course including steps
    const updatedCourse = await prisma.generatedCourse.findUnique({
      where: { id: courseId },
      include: { steps: { orderBy: { sequenceNumber: 'asc' } } }
    });

    return res.status(200).json({ status: 'success', data: { course: updatedCourse } });
  } catch (dbErr) {
    console.error(`[AI] Extend DB save failed -> returning in-memory update`, dbErr);
    return res.status(200).json({
      status: 'success',
      data: { course: { ...course, fullContent: updatedContent }, offline: true }
    });
  }
};

// @desc    Toggle progress completeness for an AI generated step
// @route   POST /api/ai/steps/toggle
// @access  Private (Student)
exports.toggleStepProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { stepId, isCompleted } = req.body;

    if (!stepId) return res.status(400).json({ message: 'stepId is required.' });

    // In-memory/offline steps skip DB
    if (stepId.startsWith('step_') || stepId.startsWith('local_')) {
      return res.status(200).json({ status: 'success', data: { step: { id: stepId, isCompleted } } });
    }

    const step = await prisma.generatedStep.findFirst({
      where: { id: stepId, generatedCourse: { userId } }
    });

    if (!step) return res.status(404).json({ message: 'Step not found or unauthorized.' });

    const updatedStep = await prisma.generatedStep.update({
      where: { id: stepId },
      data: { isCompleted }
    });

    res.status(200).json({ status: 'success', data: { step: updatedStep } });
  } catch (err) {
    console.error('[AI] toggleStepProgress error:', err);
    res.status(500).json({ message: 'Failed to toggle step progress.', error: err.message });
  }
};

// @desc    Perform AI Code Review (Cleanliness, Perf, Security)
// @route   POST /api/ai/review-code
// @access  Private (Student)
exports.reviewCode = async (req, res) => {
  try {
    const { codeText, inputType } = req.body;
    
    if (!codeText) {
      return res.status(400).json({ message: 'Code or URL is required for review.' });
    }

    let payloadToAnalyze = codeText;
    let filename = 'snippet';

    if (inputType === 'github') {
      const { fetchFromGitHub } = require('../src/reviewer/reviewer.github');
      const result = await fetchFromGitHub(codeText);
      payloadToAnalyze = result.code;
      filename = result.filename;
    } else if (inputType === 'upload' && codeText.startsWith('User uploaded a ZIP file named:')) {
      // Frontend doesn't currently upload the binary file for zips.
      // We will parse the placeholder codeText directly for now.
      filename = codeText.split('named: ')[1]?.split('.')[0] + '.zip' || 'uploaded.zip';
    }

    const { reviewCode: runAdvancedReview } = require('../src/reviewer/reviewer.service');
    const reviewData = await runAdvancedReview(payloadToAnalyze, filename, inputType);

    let savedReview = null;
    try {
      savedReview = await prisma.codeReview.create({
        data: {
          userId: req.user.id,
          filename,
          codeText: payloadToAnalyze ? payloadToAnalyze.substring(0, 5000) : '',
          reviewData,
          inputType
        }
      });
    } catch (dbErr) {
      console.error('[AI] Could not save CodeReview to DB:', dbErr);
    }

    // Real-Time Notification Push
    const { notifyUser } = require('../utils/socketManager');
    notifyUser(req.user.id, 'review_complete', { 
      filename, 
      prUrl: reviewData.data?.html_url || '#' 
    });

    // Non-blocking email
    if (req.user && req.user.email) {
      const sendEmail = require('../utils/sendEmail');
      const { codeReviewEmail } = require('../utils/emailTemplates');
      sendEmail({
        email: req.user.email,
        subject: '💻 Code Review Complete!',
        message: `Hi ${req.user.name},\n\nYour code review for ${filename} is done. Check your repo!`,
        html: codeReviewEmail(req.user.name, filename, reviewData.data?.html_url || '#')
      }).catch(err => console.error('Failed to send code review email:', err));
    }

    return res.status(200).json({
      status: 'success',
      data: { review: reviewData }
    });

  } catch (err) {
    console.error('[AI] reviewCode error:', err);
    return res.status(500).json({ message: 'Code review failed.', error: err.message });
  }
};

// @desc    Get all past code reviews for a user
// @route   GET /api/ai/review-history
// @access  Private (Student)
exports.getCodeReviews = async (req, res) => {
  try {
    const reviews = await prisma.codeReview.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        filename: true,
        inputType: true,
        createdAt: true,
        reviewData: true
      }
    });
    
    return res.status(200).json({
      status: 'success',
      data: { reviews }
    });
  } catch (err) {
    console.error('[AI] getCodeReviews error:', err);
    return res.status(500).json({ message: 'Failed to fetch reviews.', error: err.message });
  }
};

// @desc    Process a chat message for the AI Tutor
// @route   POST /api/ai/tutor-chat
// @access  Private (Student)
exports.askTutorChat = async (req, res) => {
  try {
    const { message, context, history } = req.body;
    
    if (!message) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    const userName = req.user?.name || 'Student';
    
    // Construct the prompt by appending the history and new message
    let prompt = `You are the GHDcodes AI Tutor, an expert software engineering mentor. You are talking to ${userName}.
Context of what the student is currently learning: "${context || 'General software development'}".

Please keep your response educational, encouraging, and concise (under 150 words). Format the response using markdown where helpful.

Conversation History:
`;

    if (history && Array.isArray(history)) {
      history.forEach(msg => {
        // Skip adding the very last message if it matches the current message just in case
        prompt += `${msg.role === 'user' ? 'Student' : 'AI Tutor'}: ${msg.content}\n`;
      });
    }

    prompt += `Student: ${message}\nAI Tutor:`;

    const aiResponse = await callGeminiText(prompt);

    return res.status(200).json({
      status: 'success',
      data: { response: aiResponse }
    });

  } catch (err) {
    console.error('[AI] askTutorChat error:', err);
    return res.status(500).json({ message: 'Failed to communicate with AI Tutor.', error: err.message });
  }
};
