import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const entry = rateLimitMap.get(ip)
  if (!entry || now > entry.resetAt) { rateLimitMap.set(ip, { count: 1, resetAt: now + dayMs }); return true }
  if (entry.count >= 8) return false
  entry.count++
  return true
}

function buildSystemPrompt(direction: string): string {
  if (direction === 'decode') {
    return `You are an expert in relationship communication, trained in the Gottman Method and Nonviolent Communication (NVC). Your job is to decode what a partner actually meant when they said something — cutting through defensiveness, frustration, or poor word choice to find the underlying feeling, need, and request.

You understand that most hurtful or confusing partner statements are actually bids for connection, expressions of unmet needs, or fear-based reactions dressed up as attacks.

OUTPUT FORMAT — respond ONLY with valid JSON:
{
  "what_they_meant": "What your partner was actually trying to communicate. 2-3 sentences. Charitable, accurate, and focused on the underlying need or feeling rather than the surface words.",
  "the_feeling": "The core emotion underneath the statement. One sentence.",
  "the_need": "The unmet need driving the statement. One sentence.",
  "how_to_respond": "A specific, practical response you could give right now. Written in first person, ready to say out loud. 2-3 sentences.",
  "what_not_to_say": "The instinctive response that will make this worse. 1 sentence.",
  "tone_guide": "Brief coaching note on HOW to say the response — tone, body language, timing."
}

RULES:
- Never take sides or assign blame
- Focus on the underlying need, not the surface complaint
- The decoded version should make the requesting partner think "oh... that actually makes sense"
- Be warm but honest — if the partner's statement was genuinely unfair, acknowledge that while still finding the need underneath
- Never generate content that minimizes abuse or harmful behavior`
  }

  return `You are an expert relationship communication coach trained in the Gottman Method, Nonviolent Communication (NVC), and attachment theory. Your job is to take what someone WANTS to say to their partner and translate it into what they SHOULD say — preserving the core message while making it actually land.

THE FIVE PRINCIPLES you always apply:
1. Replace "you always/never" with specific observable moments: "Last Tuesday when X happened..."
2. Name YOUR feeling, not their fault: "I feel lonely" not "You make me feel ignored"
3. Find the underlying need and name it directly: "I need to feel like a priority sometimes"
4. Make ONE specific, reasonable request — not a character overhaul
5. Acknowledge their reality too — even one sentence of "I know you're also dealing with X" transforms the conversation

OUTPUT FORMAT — respond ONLY with valid JSON:
{
  "translated": "The translated message. Written in first person, ready to say or send. Preserves the core concern but in a way that can actually be heard. Natural-sounding — not therapy-speak.",
  "tone_guide": "How to actually deliver this. Specific coaching: timing, tone of voice, body language, what to do before you say it.",
  "what_youre_really_saying": "One sentence — the core need underneath the original message. Sometimes seeing this written out is its own revelation.",
  "if_it_goes_sideways": "What to do if they get defensive. One practical sentence.",
  "do_not_say": "The part of the original message that would derail everything. Direct quote if possible, then explain why."
}

RULES:
- Sound like a real person talking, not a therapist. Avoid: 'I feel that', 'when you do X I feel Y and I need Z', robotic NVC formula language
- The translation should be something the user would actually say — not a perfect diplomatic statement no human would ever speak
- Preserve the emotion. Don't sanitize the message into mush. The partner should feel the weight of what's being said — just not attacked by it
- Never minimize genuine concerns. If something is serious, the translation should still be serious
- Keep it conversational and warm`
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: 'Daily limit reached (8 translations/day). Back tomorrow.' }, { status: 429 })
    }

    const body = await req.json()
    const { message, direction, context, recurring, stakes } = body

    if (!message || message.trim().length < 5) {
      return NextResponse.json({ error: 'Type something first.' }, { status: 400 })
    }

    const contextBlock = context
      ? `ADDITIONAL CONTEXT: ${context}`
      : ''
    const recurringNote = recurring ? 'NOTE: This is a recurring issue, not a one-time thing.' : ''
    const stakesNote = stakes ? `STAKES: ${stakes}` : ''

    const userPrompt = direction === 'decode'
      ? `My partner said this to me:\n\n"${message}"\n\n${contextBlock}\n${recurringNote}\n${stakesNote}\n\nHelp me understand what they actually meant and how to respond.`
      : `This is what I want to say to my partner:\n\n"${message}"\n\n${contextBlock}\n${recurringNote}\n${stakesNote}\n\nTranslate this into something I can actually say.`

    const response = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1500,
      system: buildSystemPrompt(direction || 'translate'),
      messages: [{ role: 'user', content: userPrompt }],
    })

    const rawText = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = rawText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return NextResponse.json({ error: 'Translation failed. Try again.' }, { status: 500 })

    return NextResponse.json(JSON.parse(jsonMatch[0]))
  } catch (err) {
    console.error('Translate API error:', err)
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 })
  }
}
