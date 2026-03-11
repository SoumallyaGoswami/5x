const { generateStudyPlan, summarizeNotes } = require('../services/aiService');

/**
 * POST /api/ai/study-plan
 * Body: { topicsRemaining: string[], deadline: string }
 * Response: { plan: { day: string; study: string }[] }
 */
async function generateStudyPlanController(req, res, next) {
  try {
    const { topicsRemaining, deadline } = req.body || {};

    if (!Array.isArray(topicsRemaining) || topicsRemaining.length === 0) {
      return res.status(400).json({
        message: 'topicsRemaining must be a non-empty array of strings.',
      });
    }

    if (!deadline || typeof deadline !== 'string') {
      return res.status(400).json({
        message: 'deadline must be an ISO date string (e.g. "2026-04-01").',
      });
    }

    const plan = await generateStudyPlan(topicsRemaining, deadline);

    return res.json({ plan });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/ai/summarize
 * Body: { note: string }
 * Response: { summary: string[] }
 */
async function summarizeNotesController(req, res, next) {
  try {
    const { note } = req.body || {};

    if (!note || typeof note !== 'string') {
      return res.status(400).json({
        message: 'note is required and must be a string.',
      });
    }

    const summary = await summarizeNotes(note);

    return res.json({ summary });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  generateStudyPlanController,
  summarizeNotesController,
};

