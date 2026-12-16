export const getLessonNotes = (lesson) => {
    if (!lesson) return null;
    
    // Priority 1: Use the new summary field from the Admin Builder
    if (lesson.summary) {
        return {
            content: lesson.summary,
            code: null,
            steps: []
        };
    }

    // Priority 2: Use legacy notes/theory
    if (lesson.notes) return lesson.notes;
    
    if (lesson.theory) {
        return {
            content: lesson.theory,
            code: lesson.code || '// No code sample needed.',
            steps: Array.isArray(lesson.steps) ? lesson.steps : [lesson.steps || 'Analyze lesson theory.']
        };
    }

    const title = lesson.title.toLowerCase();
    let content = `In this module, you will learn the core foundations of ${lesson.title}. Focus on writing clean code, maintaining consistent design systems, and following standardized architectural patterns.`;
    let code = `// GHDcodes Developer Cheat Sheet\nconst configureSession = () => {\n  console.log("Lecture session compiled successfully!");\n};\nconfigureSession();`;
    let steps = [
        "Deconstruct the core architectural problem.",
        "Outline visual structure & mock states.",
        "Compile testing sandbox loops.",
        "Perform regression verification."
    ];

    if (title.includes("design") || title.includes("figma") || title.includes("ui") || title.includes("ux")) {
        content = "Design thinking is a human-centered, iterative approach to problem-solving. Use Auto Layout in Figma to build responsive, flex-like containers that stretch and align dynamically based on screens padding constraints.";
        code = `/* Responsive Flex Container */\n.container {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  padding: 20px;\n  border-radius: 12px;\n  background: rgba(139, 92, 246, 0.1);\n  backdrop-filter: blur(8px);\n}`;
        steps = [
            "Empathize with user viewport behaviors.",
            "Define structural constraints (Figma Auto Layout).",
            "Prototype responsive mock frameworks.",
            "Validate visual spacing in staging."
        ];
    } else if (title.includes("api") || title.includes("node") || title.includes("express") || title.includes("webhook")) {
        content = "Webhooks are automated POST requests sent from a system to your server when events happen. Secure your endpoints by validating HMAC webhook signatures to confirm payload integrity, and send a 200 OK status hook immediately.";
        code = `// Express Webhook Receiver Endpoint\nconst express = require('express');\nconst app = express();\n\napp.post('/webhooks/payment', express.json(), (req, res) => {\n  const payload = req.body;\n  console.log("💳 Received Payment webhook:", payload.id);\n  res.status(200).send({ received: true });\n});`;
        steps = [
            "Establish SSL secure receiver web servers.",
            "Expose secure route channels (POST).",
            "Authenticate server origins via request header keys.",
            "Acknowledge payload receipts immediately with HTTP 200."
        ];
    } else if (title.includes("react") || title.includes("dom") || title.includes("hooks") || title.includes("component")) {
        content = "React functional components return JSX structures. Use the state Hook (useState) to trigger virtual DOM updates. Avoid direct DOM manipulations, letting React compute structural diff changes and paint updates efficiently.";
        code = `// React Functional Component with State Hook\nimport React, { useState } from 'react';\n\nexport default function ClickCounter() {\n  const [clicks, setClicks] = useState(0);\n  return (\n    <button onClick={() => setClicks(c => c + 1)}>\n      Compiled Clicks: {clicks}\n    </button>\n  );\n}`;
        steps = [
            "Define functional component state parameters.",
            "Initialize state variables via hook triggers.",
            "Bind event handlers to user elements.",
            "Verify component updates on screen redraws."
        ];
    } else if (title.includes("mongo") || title.includes("database") || title.includes("model")) {
        content = "MongoDB is a document-oriented NoSQL database. Documents are stored in dynamic BSON structures. Express data relationships using referencing (storing ObjectIds) or embedding depending on data access patterns.";
        code = `// Mongoose Data Schema Definition\nconst mongoose = require('mongoose');\n\nconst CourseSchema = new mongoose.Schema({\n  title: { type: String, required: true },\n  progress: { type: Number, default: 0 },\n  lessons: [{ title: String, completed: Boolean }]\n});\n\nmodule.exports = mongoose.model('Course', CourseSchema);`;
        steps = [
            "Identify query access pathways and document fields.",
            "Draft logical models using BSON schemas.",
            "Establish database connections.",
            "Perform CRUD validation procedures."
        ];
    }

    return { content, code, steps };
};
