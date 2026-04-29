const { Course, Module, Lesson, Quiz, QuizQuestion, Enrollment, User, LessonProgress } = require('../models');

/**
 * COURSE CONTENT MANAGEMENT
 */
const getInstructorCourses = async (req, res) => {
  try {
    const courses = await Course.findAll({
      where: { tenant_id: req.tenant.id, instructor_id: req.user.id },
      order: [['created_at', 'DESC']]
    });
    res.json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch courses.' });
  }
};

const createCourse = async (req, res) => {
  console.log('--- NEW COURSE ATTEMPT ---');
  console.log('Body:', req.body);
  console.log('File:', req.file);
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title is required.' });

    // Generate slug from title
    const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') + '-' + Date.now();

    if (!req.tenant) return res.status(400).json({ success: false, message: 'Academy context not found. Please ensure you are accessing via a valid academy URL.' });

    // Prepare course data
    const courseData = {
      ...req.body,
      slug,
      tenant_id: req.tenant.id,
      instructor_id: req.body.instructor_id || req.user.id,
      status: 'draft'
    };

    // Clean up optional fields: if they are empty strings, set to null or delete
    if (!courseData.category_id || courseData.category_id === '') {
       delete courseData.category_id;
    }

    if (req.file) {
      courseData.thumbnail_url = `/uploads/${req.file.filename}`;
    }

    // FINAL DATA CLEANUP: Ensure no empty strings reach the DB for foreign keys
    const finalData = {};
    for (const key in courseData) {
      if (courseData[key] !== '' && courseData[key] !== undefined && courseData[key] !== null) {
        finalData[key] = courseData[key];
      }
    }

    const course = await Course.create(finalData);
    res.status(201).json({ success: true, course });
  } catch (error) {
    // WRITE ERROR TO A FILE SO I CAN SEE IT
    const fs = require('fs');
    const logMsg = `\n--- ERROR AT ${new Date().toISOString()} ---\n` + 
                   `Message: ${error.message}\n` + 
                   `Stack: ${error.stack}\n` +
                   `Data Attempted: ${JSON.stringify(req.body)}\n`;
    fs.appendFileSync('error_log.txt', logMsg);

    console.error('Create course error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCourseCurriculum = async (req, res) => {
  try {
    const { courseId } = req.params;
    const modules = await Module.findAll({
      where: { course_id: courseId },
      include: [{ model: Lesson, as: 'lessons' }],
      order: [['sort_order', 'ASC'], [{ model: Lesson, as: 'lessons' }, 'sort_order', 'ASC']]
    });
    res.json({ success: true, modules });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch curriculum.' });
  }
};

const createModule = async (req, res) => {
  try {
    const { courseId } = req.params;
    const module = await Module.create({ ...req.body, course_id: courseId });
    res.status(201).json({ success: true, module });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create module.' });
  }
};

const createLesson = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const lesson = await Lesson.create({ ...req.body, module_id: moduleId });
    res.status(201).json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create lesson.' });
  }
};

/**
 * QUIZ MANAGEMENT
 */
const createQuiz = async (req, res) => {

  try {
    const { lesson_id, title, passing_score, questions } = req.body;
    
    const quiz = await Quiz.create({ lesson_id, title, passing_score });
    
    if (questions && questions.length > 0) {
      const questionData = questions.map(q => ({ ...q, quiz_id: quiz.id }));
      await QuizQuestion.bulkCreate(questionData);
    }

    res.status(201).json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create quiz.' });
  }
};

/**
 * STUDENT ANALYTICS
 */
const getStudentProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const enrollments = await Enrollment.findAll({
      where: { course_id: courseId },
      include: [
        { model: User, as: 'student', attributes: ['name', 'email'] },
        { model: LessonProgress, as: 'progress', include: [{ model: Lesson, attributes: ['title'] }] }
      ]
    });
    res.json({ success: true, enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch progress.' });
  }
};

/**
 * ASSIGNMENT GRADING
 */
const getPendingAssignments = async (req, res) => {
  try {
    const { AssignmentSubmission, Lesson } = require('../models');
    const submissions = await AssignmentSubmission.findAll({
      include: [
        { model: User, as: 'student', attributes: ['name', 'email'] },
        { 
          model: Lesson, 
          include: [{ model: Module, as: 'module', include: [{ model: Course, where: { instructor_id: req.user.id } }] }] 
        }
      ],
      where: { status: 'submitted' }
    });
    res.json({ success: true, submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch submissions.' });
  }
};

const gradeAssignment = async (req, res) => {
  try {
    const { AssignmentSubmission } = require('../models');
    const { submissionId } = req.params;
    const { grade, instructor_feedback } = req.body;

    const submission = await AssignmentSubmission.findByPk(submissionId);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found.' });

    await submission.update({
      grade,
      instructor_feedback,
      status: 'graded'
    });

    res.json({ success: true, message: 'Assignment graded.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to grade assignment.' });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findOne({
      where: { id: req.params.id, tenant_id: req.tenant.id }
    });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    await course.destroy();
    res.json({ success: true, message: 'Course deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete course.' });
  }
};

module.exports = { 
  getInstructorCourses, 
  createCourse, 
  deleteCourse,
  getCourseCurriculum,
  createModule,
  createLesson,
  createQuiz, 
  getStudentProgress,
  getPendingAssignments,
  gradeAssignment
};
