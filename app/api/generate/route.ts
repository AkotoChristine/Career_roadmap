// app/api/generate/route.ts
import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';
import type { RoadmapRequest, Roadmap } from '@/lib/types';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert career coach who builds detailed, realistic career roadmaps. You give specific, actionable advice — never generic platitudes.

Output JSON ONLY. No markdown fences. No preamble. Match this exact schema:

{
  "summary": "1-2 sentences: the journey from current state to target",
  "phases": [
    {
      "number": 1,
      "title": "Short phase name (3-5 words)",
      "duration": "e.g. 'Months 1-3'",
      "focus": "One sentence: what this phase is about",
      "skills_to_build": ["specific skill 1", "specific skill 2"],
      "actions": [
        {"title": "Action title", "detail": "Specific thing to do with concrete examples"}
      ],
      "milestone": "Measurable signal this phase is complete"
    }
  ],
  "key_resources": [
    {"name": "Resource name", "type": "course | book | community | tool | certification", "why": "Why this matters for their path"}
  ],
  "watch_outs": ["Specific pitfall 1", "Specific pitfall 2"]
}

Rules:
- Phase count by timeline: 3 phases for 3-month, 4 for 6-month, 4-5 for 12-month, 5 for 2-year+
- 3-5 actions per phase
- 4-6 key resources total
- 3-5 watch-outs
- Reference real tools, real platforms, real communities (e.g. specific courses, specific Discord servers, specific certifications)
- Account for the user's stated constraints
- Tailor to the specific target — never use generic advice that could apply to any career`;

export async function POST(request: Request) {
  try {
    const body: RoadmapRequest = await request.json();
    const { current, target, timeline, skills, constraints } = body;

    // Basic validation
    if (!current?.trim() || !target?.trim() || !timeline?.trim()) {
      return NextResponse.json(
        { error: 'Missing required fields: current, target, and timeline are all required' },
        { status: 400 }
      );
    }

    const userPrompt = `Build a career roadmap:

Current situation: ${current}
Target: ${target}
Timeline: ${timeline}
Current skills/experience: ${skills?.trim() || 'Not specified'}
Constraints: ${constraints?.trim() || 'None specified'}

Return the JSON only. No preamble, no markdown fences.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    });

    // Extract text from response
    const textBlock = response.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text returned from Claude');
    }
    const rawText = textBlock.text.trim();

    // Parse JSON — be defensive in case Claude wraps it
    let roadmap: Roadmap;
    try {
      roadmap = JSON.parse(rawText);
    } catch {
      // Try to pull JSON out of any wrapping
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('Claude did not return valid JSON');
      roadmap = JSON.parse(match[0]);
    }

    return NextResponse.json(roadmap);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[generate] error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}