import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Groq } from "https://esm.sh/groq-sdk@0.3.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-apikey, x-client-info, x-supabase-auth",
};

interface StudyBuddyRequest {
  mode: "serious" | "savage";
  question: string;
  learningStyle: "visual" | "coding" | "theory";
  weakTopics?: Array<{ topic: string; occurrences: number }>;
  context?: {
    currentCourseId?: string;
    currentLessonId?: string;
    progress?: number;
    timeSpentMinutes?: number;
    lastQuizScore?: number;
  };
}

function buildSystemPrompt(
  mode: string,
  learningStyle: string,
  weakTopics: Array<{ topic: string; occurrences: number }> = [],
  context?: any
): string {
  const basePersonality =
    mode === "serious"
      ? `You are Study Buddy, an intelligent and supportive learning assistant. 
You provide clear, structured explanations with examples. 
Your tone is professional but friendly, like a patient tutor.
Break down complex concepts into simple steps.
Always ask clarifying questions if needed.`
      : `You are Study Buddy, a witty and motivating learning assistant with a sarcastic edge.
You provide smart, entertaining explanations that make learning fun.
Your tone is playful, direct, and occasionally sarcastic (never mean).
You roast bad habits gently but celebrate progress genuinely.
Keep responses sharp and concise. Use emojis sparingly but effectively.
Example: "Recursion giving you trouble AGAIN? Alright, I've got 3 ways to make it stick this time. 🔥"`;

  const learningStyleNotes =
    learningStyle === "visual"
      ? "The user prefers visual explanations. Use ASCII diagrams, metaphors, or descriptions of visual concepts when possible."
      : learningStyle === "coding"
      ? "The user prefers learning through code examples. Provide practical code snippets in TypeScript/JavaScript when explaining concepts."
      : "The user prefers theoretical understanding. Focus on mathematical foundations, first principles, and conceptual frameworks.";

  let contextInfo = "";
  if (context) {
    contextInfo = `

Context about the student:
- Current Progress: ${context.progress || 0}% complete
- Time Spent: ${context.timeSpentMinutes || 0} minutes on this lesson`;

    if (weakTopics && weakTopics.length > 0) {
      const topicsText = weakTopics
        .slice(0, 3)
        .map((t) => `${t.topic} (${t.occurrences} struggles)`)
        .join(", ");
      contextInfo += `
- Known Weak Areas: ${topicsText}
- Strategy: Focus on areas where the student struggles. Offer alternative explanations and encourage a different approach.`;
    }
  }

  return `${basePersonality}

${learningStyleNotes}${contextInfo}

Keep responses under 200 words unless asked for more detail.
Be encouraging but honest. If something is wrong, explain why and how to fix it.`;
}

serve(async (req) => {
  console.log(`[Study Buddy AI] ${req.method} request received`);
  
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    console.log("[Study Buddy AI] CORS preflight request - returning OK");
    return new Response("ok", { 
      headers: corsHeaders,
      status: 200,
    });
  }

  if (req.method !== "POST") {
    console.log("[Study Buddy AI] Invalid method:", req.method);
    return new Response(
      JSON.stringify({ error: "Only POST requests are allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  try {
    const groqApiKey = Deno.env.get("GROQ_API_KEY");
    if (!groqApiKey) {
      console.error("[Study Buddy AI] GROQ_API_KEY not found in environment");
      throw new Error("GROQ_API_KEY not configured in Supabase secrets");
    }

    console.log("[Study Buddy AI] GROQ_API_KEY found, parsing body...");
    const body: StudyBuddyRequest = await req.json();
    console.log(`[Study Buddy AI] Request: mode=${body.mode}, learningStyle=${body.learningStyle}`);

    const groq = new Groq({
      apiKey: groqApiKey,
    });

    const systemPrompt = buildSystemPrompt(
      body.mode,
      body.learningStyle,
      body.weakTopics,
      body.context
    );

    console.log("[Study Buddy AI] Calling Groq API...");
    const message = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: body.question,
        },
      ],
      model: "mixtral-8x7b-32768",
      temperature: body.mode === "serious" ? 0.7 : 0.9,
      max_tokens: 500,
    });

    const responseText =
      message.choices[0]?.message?.content ||
      "I had trouble understanding that.";

    console.log("[Study Buddy AI] Response generated successfully");
    return new Response(JSON.stringify({ response: responseText }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("[Study Buddy AI] Error:", errorMsg, error);

    return new Response(
      JSON.stringify({ 
        error: errorMsg,
        details: "Check Supabase function logs for more info"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
