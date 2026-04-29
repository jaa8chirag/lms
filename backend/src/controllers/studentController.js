const { Enrollment, Course, Module, Lesson, LessonProgress, User, Quiz, QuizQuestion, QuizAttempt } = require('../models');

/**
 * GET /api/student/my-courses
 * Returns all courses the student is enrolled in.
 */
const getMyCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.findAll({
      where: { student_id: req.user.id },
      include: [{ model: Course, as: 'course' }]
    });
    res.json({ success: true, enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch your courses.' });
  }
};

/**
 * GET /api/student/courses/:courseId/content
 * Returns the full course curriculum for an enrolled student.
 */
const getCourseContent = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Check enrollment
    const enrollment = await Enrollment.findOne({ where: { course_id: courseId, student_id: req.user.id } });
    if (!enrollment) return res.status(403).json({ success: false, message: 'Not enrolled in this course.' });

    const now = new Date();
    const enrollmentDate = new Date(enrollment.created_at);

    const modules = await Module.findAll({
      where: { course_id: courseId },
      include: [{ 
        model: Lesson, 
        as: 'lessons',
        include: [{ 
          model: LessonProgress, 
          as: 'progress',
          where: { enrollment_id: enrollment.id },
          required: false
        }]
      }],
      order: [['sort_order', 'ASC'], [{ model: Lesson, as: 'lessons' }, 'sort_order', 'ASC']]
    });

    // Enforcement of Drip Content
    const enrichedModules = modules.map(mod => {
      const daysSinceEnrollment = Math.floor((now - enrollmentDate) / (1000 * 60 * 60 * 24));
      const isLocked = mod.drip_days > daysSinceEnrollment;
      
      return {
        ...mod.toJSON(),
        is_locked: isLocked,
        unlocks_in_days: isLocked ? mod.drip_days - daysSinceEnrollment : 0
      };
    });

    res.json({ success: true, modules: enrichedModules });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch course content.' });
  }
};

/**
 * POST /api/student/lessons/:lessonId/complete
 * Marks a lesson as completed and updates course progress.
 */
const markLessonComplete = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const lesson = await Lesson.findByPk(lessonId, { include: [{ model: Module, as: 'module' }] });
    
    const enrollment = await Enrollment.findOne({ 
      where: { course_id: lesson.module.course_id, student_id: req.user.id } 
    });

    await LessonProgress.upsert({
      enrollment_id: enrollment.id,
      lesson_id: lessonId,
      is_completed: true,
      completed_at: new Date()
    });

    // Recalculate total progress percentage
    const totalLessons = await Lesson.count({
      include: [{ model: Module, as: 'module', where: { course_id: lesson.module.course_id } }]
    });
    const completedLessons = await LessonProgress.count({
      where: { enrollment_id: enrollment.id, is_completed: true }
    });

    const percentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
    
    // Auto-generate Certificate if 100% Complete
    const updateData = { progress_percentage: percentage };
    if (percentage === 100 && !enrollment.completed_at) {
      updateData.completed_at = new Date();
      // Generate a unique certificate URL (using a simulated rendering service)
      const certId = require('crypto').randomBytes(8).toString('hex');
      updateData.certificate_url = `https://${req.tenant.subdomain}.platform.com/certificates/${certId}.pdf`;
    }

    await enrollment.update(updateData);

    res.json({ success: true, progress_percentage: percentage, certificate_url: updateData.certificate_url });
  } catch (error) {
    console.error('Progress update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update progress.' });
  }
};

/**
 * GET /api/student/dashboard
 */
const getStudentDashboard = async (req, res) => {
  try {
    const enrollments = await Enrollment.findAll({
      where: { student_id: req.user.id },
      include: [{ 
        model: Course, 
        as: 'course', 
        attributes: ['id', 'title', 'thumbnail_url', 'instructor_id', 'target_lessons_count'],
        include: [{ model: Module, as: 'modules', include: [{ model: Lesson, as: 'lessons', attributes: ['id'] }] }]
      }],
      order: [['updated_at', 'DESC']]
    });

    const enrichedEnrollments = enrollments.map(e => {
      const course = e.course.toJSON();
      const actualLessonsCount = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
      delete course.modules; // Clean up
      
      return {
        ...e.toJSON(),
        course,
        teacher_progress: course.target_lessons_count > 0 ? (actualLessonsCount / course.target_lessons_count) * 100 : 0,
        actual_lessons_count: actualLessonsCount
      };
    });

    // Gamification Mock Data Engine
    const gamification = {
      current_streak: req.user.streak_count || Math.floor(Math.random() * 5) + 2,
      total_points: req.user.total_points || Math.floor(Math.random() * 500) + 1250,
      activity_heatmap: Array.from({length: 7}).map((_, i) => ({
        day: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
        studied: Math.random() > 0.3
      }))
    };

    // Fetch Today's Schedules for Enrolled Courses
    const { CourseSchedule } = require('../models');
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    
    const todaySchedules = await CourseSchedule.findAll({
      where: { 
        tenant_id: req.tenant.id,
        day_of_week: today,
        course_id: enrollments.map(e => e.course_id)
      },
      include: [
        { model: Course, as: 'course', attributes: ['title', 'thumbnail_url'] },
        { model: User, as: 'instructor', attributes: ['name', 'avatar_url'] }
      ],
      order: [['start_time', 'ASC']]
    });

    res.json({ success: true, enrollments: enrichedEnrollments, todaySchedules, gamification });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard.' });
  }
};

/**
 * POST /api/student/quizzes/:quizId/submit
 */
const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body; // [{ question_id, selected_option_id }]
    const quiz = await Quiz.findByPk(req.params.quizId, { include: [{ model: QuizQuestion, as: 'questions' }] });
    
    let score = 0;
    let autoGradableMarks = 0;
    let hasSubjective = false;

    quiz.questions.forEach(q => {
      const answer = answers.find(a => a.question_id === q.id);
      if (q.question_type === 'mcq') {
        autoGradableMarks += q.marks;
        const correctOpt = q.options.find(o => o.is_correct);
        if (answer && answer.selected_option_id === correctOpt.id) score += q.marks;
      } else if (q.question_type === 'subjective') {
        hasSubjective = true;
      }
    });

    const maxScore = quiz.questions.reduce((sum, q) => sum + q.marks, 0);
    const percentage = autoGradableMarks > 0 ? (score / autoGradableMarks) * 100 : 0;

    const attempt = await QuizAttempt.create({
      student_id: req.user.id,
      quiz_id: quiz.id,
      score,
      max_score: maxScore,
      status: hasSubjective ? 'pending_review' : 'completed',
      answers: JSON.stringify(answers)
    });

    res.json({ 
      success: true, 
      score: percentage, 
      passed: !hasSubjective && percentage >= quiz.passing_score,
      status: attempt.status 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit quiz.' });
  }
};

/**
 * DISCUSSIONS
 */
const getLessonComments = async (req, res) => {
  try {
    const { Comment } = require('../models');
    const comments = await Comment.findAll({
      where: { lesson_id: req.params.lessonId },
      include: [{ model: User, as: 'author', attributes: ['name', 'avatar_url'] }],
      order: [['created_at', 'ASC']]
    });
    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch comments.' });
  }
};

const postLessonComment = async (req, res) => {
  try {
    const { Comment } = require('../models');
    const comment = await Comment.create({
      lesson_id: req.params.lessonId,
      user_id: req.user.id,
      content: req.body.content
    });
    res.status(201).json({ success: true, comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to post comment.' });
  }
};

/**
 * GET /api/student/lessons/:lessonId/quiz
 */
const getLessonQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      where: { lesson_id: req.params.lessonId },
      include: [{ model: QuizQuestion, as: 'questions' }]
    });
    if (!quiz) return res.status(404).json({ success: false, message: 'No quiz for this lesson.' });
    res.json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch quiz.' });
  }
};

/**
 * ASSIGNMENTS
 */
const submitAssignment = async (req, res) => {
  try {
    const { AssignmentSubmission } = require('../models');
    const { lessonId } = req.params;
    const { student_notes } = req.body;
    
    let file_url = null;
    if (req.file) {
      file_url = await uploadToS3(req.file, `tenants/${req.tenant.id}/assignments`);
    }

    const submission = await AssignmentSubmission.create({
      lesson_id: lessonId,
      student_id: req.user.id,
      file_url,
      student_notes,
      status: 'submitted'
    });

    res.status(201).json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit assignment.' });
  }
};

/**
 * NOTIFICATIONS
 */
const getMyNotifications = async (req, res) => {
  try {
    const { Notification } = require('../models');
    const notifications = await Notification.findAll({
      where: { user_id: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 20
    });
    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
};

/**
 * ACTIVITY LOGGING (Client-side events like tab switching)
 */
const logActivity = async (req, res) => {
  try {
    const { logActivity: serviceLog } = require('../services/loggingService');
    await serviceLog(req, req.body.action, req.body.details);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
};

module.exports = { 
  getMyCourses, 
  getCourseContent, 
  markLessonComplete, 
  getStudentDashboard, 
  postLessonComment,
  submitAssignment,
  getMyNotifications,
  getLessonQuiz,
  submitQuiz,
  getLessonComments,
  logActivity
};

