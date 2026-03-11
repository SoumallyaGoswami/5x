// AI service layer for Journey Tracker
// This file is responsible for all AI-related business logic.
// Frontend must NEVER call AI providers directly.

/**
 * Generate a study plan given remaining topics and a deadline.
 * This implementation is deterministic and does not require an external AI provider,
 * but is structured so that you can plug in a real LLM call inside this function.
 *
 * @param {string[]} topicsRemaining
 * @param {string} deadline ISO date string (e.g. "2026-04-01")
 * @returns {Promise<{ day: string; study: string }[]>}
 */
async function generateStudyPlan(topicsRemaining, deadline) {
  if (!Array.isArray(topicsRemaining) || topicsRemaining.length === 0) {
    return [];
  }

  const today = startOfToday();
  const endDate = parseISODate(deadline);

  if (!endDate || endDate < today) {
    // If deadline is invalid or already past, just return a simple one-topic-per-day plan
    return topicsRemaining.map((topic, index) => ({
      day: `Day ${index + 1}`,
      study: topic,
    }));
  }

  const totalDays = differenceInDaysInclusive(today, endDate);

  // If there are fewer days than topics, we may need to group topics per day.
  const plan = [];
  const topicsPerDay = Math.max(1, Math.floor(topicsRemaining.length / totalDays));
  let topicIndex = 0;

  for (let dayIndex = 0; dayIndex < totalDays && topicIndex < topicsRemaining.length; dayIndex += 1) {
    const dayNumber = dayIndex + 1;
    const topicsForThisDay = [];

    for (let i = 0; i < topicsPerDay && topicIndex < topicsRemaining.length; i += 1) {
      topicsForThisDay.push(topicsRemaining[topicIndex]);
      topicIndex += 1;
    }

    // If we are at the last day and still have topics left, put all remaining topics here.
    if (dayIndex === totalDays - 1 && topicIndex < topicsRemaining.length) {
      while (topicIndex < topicsRemaining.length) {
        topicsForThisDay.push(topicsRemaining[topicIndex]);
        topicIndex += 1;
      }
    }

    plan.push({
      day: `Day ${dayNumber}`,
      study: topicsForThisDay.join(', '),
    });
  }

  return plan;
}

/**
 * Summarize a long note into bullet points.
 * For now, this uses a simple heuristic-based approach that can be replaced
 * with a real AI summarization call.
 *
 * @param {string} note
 * @returns {Promise<string[]>}
 */
async function summarizeNotes(note) {
  if (!note || typeof note !== 'string') {
    return [];
  }

  const cleaned = note
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return [];
  }

  // Heuristic: split on sentence boundaries and keep the most informative sentences.
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Score sentences by length as a rough proxy for information content.
  const scored = sentences
    .map((sentence, index) => ({
      sentence,
      index,
      score: sentence.length,
    }))
    .sort((a, b) => b.score - a.score);

  const topCount = Math.min(5, scored.length || 0);
  const topSentences = scored.slice(0, topCount).sort((a, b) => a.index - b.index);

  return topSentences.map((item) => item.sentence);
}

/**
 * Example of how you would call a real AI model from here.
 * This is NOT invoked by default, but shows the prompt structure.
 *
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @returns {Promise<string>}
 */
async function callLanguageModelExample(systemPrompt, userPrompt) {
  // Example using a generic fetch to an AI provider.
  // Replace this with your actual provider (OpenAI, Gemini, etc).
  //
  // const response = await fetch('https://api.openai.com/v1/chat/completions', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
  //   },
  //   body: JSON.stringify({
  //     model: 'gpt-4.1-mini',
  //     messages: [
  //       { role: 'system', content: systemPrompt },
  //       { role: 'user', content: userPrompt },
  //     ],
  //   }),
  // });
  //
  // const json = await response.json();
  // return json.choices?.[0]?.message?.content ?? '';

  return `SYSTEM: ${systemPrompt}\nUSER: ${userPrompt}`;
}

// Helper functions

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseISODate(value) {
  if (!value || typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function differenceInDaysInclusive(start, end) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / msPerDay);
  return diffDays + 1;
}

module.exports = {
  generateStudyPlan,
  summarizeNotes,
  callLanguageModelExample,
};

