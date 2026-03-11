const Course = require('../models/Course');

// GET /api/courses
function getCourses(req, res) {
  const courses = Course.getAllCourses();
  res.json({ courses });
}

// POST /api/courses
function createCourse(req, res) {
  const { name } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Course name is required' });
  }

  const course = Course.addCourse(name);

  res.status(201).json({
    message: 'Course added',
    course
  });
}

module.exports = {
  getCourses,
  createCourse
};

