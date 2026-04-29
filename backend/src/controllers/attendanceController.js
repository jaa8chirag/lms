const { Attendance, User, Course, Enrollment } = require('../models');
const { Op } = require('sequelize');

/**
 * POST /api/instructor/courses/:courseId/attendance
 * Marks attendance for multiple students at once.
 */
const markAttendance = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { date, records } = req.body; // records: [{ student_id, status, remarks }]

    const attendanceRecords = records.map(r => ({
      ...r,
      course_id: courseId,
      tenant_id: req.tenant.id,
      date: date || new Date()
    }));

    // Use upsert-like logic (destroy existing for the same date/course/student then bulk create)
    const studentIds = records.map(r => r.student_id);
    await Attendance.destroy({
      where: {
        course_id: courseId,
        date: date || new Date(),
        student_id: { [Op.in]: studentIds }
      }
    });

    await Attendance.bulkCreate(attendanceRecords);
    res.json({ success: true, message: 'Attendance updated successfully.' });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark attendance.' });
  }
};

/**
 * GET /api/instructor/courses/:courseId/attendance?date=YYYY-MM-DD
 * Gets attendance records for a specific date.
 */
const getCourseAttendance = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { date } = req.query;

    const records = await Attendance.findAll({
      where: {
        course_id: courseId,
        date: date || new Date().toISOString().split('T')[0]
      },
      include: [{ model: User, as: 'student', attributes: ['id', 'name', 'email'] }]
    });

    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch attendance.' });
  }
};

/**
 * GET /api/student/courses/:courseId/attendance
 * Returns the logged-in student's attendance history for a course.
 */
const getMyAttendance = async (req, res) => {
  try {
    const { courseId } = req.params;
    const records = await Attendance.findAll({
      where: {
        course_id: courseId,
        student_id: req.user.id
      },
      order: [['date', 'DESC']]
    });

    const totalDays = records.length;
    const presentDays = records.filter(r => r.status === 'present' || r.status === 'late').length;
    const percentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    res.json({ 
      success: true, 
      records, 
      stats: {
        total_days: totalDays,
        present_days: presentDays,
        percentage: percentage.toFixed(1)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch attendance history.' });
  }
};

/**
 * GET /api/instructor/courses/:courseId/students
 * Gets all students enrolled in a course for attendance marking.
 */
const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;
    const enrollments = await Enrollment.findAll({
      where: { course_id: courseId },
      include: [{ model: User, as: 'student', attributes: ['id', 'name', 'email'] }]
    });
    res.json({ success: true, students: enrollments.map(e => e.student) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch students.' });
  }
};

/**
 * GET /api/instructor/attendance/report/:courseId
 */
const getAttendanceReport = async (req, res) => {
  try {
    const { courseId } = req.params;
    const stats = await Attendance.findAll({
      where: { course_id: courseId },
      attributes: [
        'student_id',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'total_classes'],
        [require('sequelize').fn('SUM', require('sequelize').literal("CASE WHEN status = 'present' THEN 1 ELSE 0 END")), 'present_count']
      ],
      include: [{ model: User, as: 'student', attributes: ['name'] }],
      group: ['student_id', 'student.id']
    });
    res.json({ success: true, report: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch attendance report.' });
  }
};

module.exports = { markAttendance, getCourseAttendance, getMyAttendance, getCourseStudents, getAttendanceReport };
