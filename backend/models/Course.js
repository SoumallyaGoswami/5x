// Simple in-memory "database" for courses
let courses = [];
let nextId = 1;

function getAllCourses() {
  return courses;
}

function addCourse(name) {
  const course = {
    id: nextId++,
    name,
    createdAt: new Date().toISOString()
  };
  courses.push(course);
  return course;
}

module.exports = {
  getAllCourses,
  addCourse
};

