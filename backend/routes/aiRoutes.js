const express = require('express');
const {
  generateStudyPlanController,
  summarizeNotesController,
} = require('../controllers/aiController');

const router = express.Router();

// POST /api/ai/study-plan
router.post('/study-plan', generateStudyPlanController);

// POST /api/ai/summarize
router.post('/summarize', summarizeNotesController);

module.exports = router;

