function fallbackInsights(title = '', content = '') {
  const cleaned = String(content || '').trim();
  const lines = cleaned
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•\s]+/, '').trim())
    .filter(Boolean);

  const action_items = lines.slice(0, 5).map((line) => line.slice(0, 120));

  const summary =
    cleaned.length > 0
      ? cleaned.slice(0, 180) + (cleaned.length > 180 ? '...' : '')
      : 'No content provided.';

  return {
    summary,
    action_items: action_items.length
      ? action_items
      : ['Review note content', 'Add next steps'],
    suggested_title: title?.trim() || 'Untitled Note',
  };
}

function safeParseJson(text) {
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

function createOpenAIError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function generateAIInsights({ title = '', content = '' }) {
  const apiKey = process.env.LLM_API_KEY;

  if (!apiKey) {
    console.warn('LLM_API_KEY not found, using fallback insights');
    return fallbackInsights(title, content);
  }

  const prompt = `
Return only valid JSON with exactly this shape:
{
  "summary": "string",
  "action_items": ["string"],
  "suggested_title": "string"
}

Analyze this note:

Title: ${title || 'Untitled'}
Content:
${content || ''}
`.trim();

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You generate concise note summaries, action items, and suggested titles.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      const errorData = safeParseJson(errText) || {};
      const apiMessage = errorData.error?.message || errText;
      const apiCode = errorData.error?.code || '';
      const combinedMessage = `${apiMessage} ${apiCode}`.toLowerCase();
      
      if (
        response.status === 401 ||
        response.status === 402 ||
        combinedMessage.includes('insufficient_quota') ||
        combinedMessage.includes('insufficient credits') ||
        combinedMessage.includes('no credits')
      ) {
        console.error('OpenAI API Error: No credits left or invalid API key');
        throw createOpenAIError(
          'OpenAI API Error: Your OpenAI credits are exhausted. Please add credits to continue using AI summaries.',
          402
        );
      }
      
      if (response.status === 429) {
        console.error('OpenAI API Error: Rate limit exceeded');
        throw createOpenAIError(
          'OpenAI API Error: Rate limit exceeded. Please wait a bit and try again.',
          429
        );
      }

      throw createOpenAIError(`OpenAI API error: ${response.status} ${apiMessage}`, response.status);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || '';

    const parsed = safeParseJson(text);
    if (!parsed) {
      return fallbackInsights(title, content);
    }

    return {
      summary: String(parsed.summary || '').trim() || fallbackInsights(title, content).summary,
      action_items: Array.isArray(parsed.action_items) ? parsed.action_items : fallbackInsights(title, content).action_items,
      suggested_title:
        String(parsed.suggested_title || '').trim() || fallbackInsights(title, content).suggested_title,
    };
  } catch (err) {
    console.error('AI Insights generation error:', err.message);
    if (err.status) {
      throw err;
    }
    return fallbackInsights(title, content);
  }
}

module.exports = {
  generateAIInsights,
};
