const express = require('express');
const courseController = require('../controllers/courseController');

const router = express.Router();

// GET /api/courses
router.get('/', courseController.getCourses);

// POST /api/courses
router.post('/', courseController.createCourse);

module.exports = router;


