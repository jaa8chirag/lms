const { CourseSchedule, User, Course } = require('../models');

/**
 * GET /api/admin/courses/:courseId/schedules
 */
const getCourseSchedules = async (req, res) => {
  try {
    const { courseId } = req.params;
    const schedules = await CourseSchedule.findAll({
      where: { course_id: courseId, tenant_id: req.tenant.id },
      include: [{ model: User, as: 'instructor', attributes: ['id', 'name', 'avatar_url'] }],
      order: [['day_of_week', 'ASC'], ['start_time', 'ASC']]
    });
    res.json({ success: true, schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch schedules.' });
  }
};

/**
 * GET /api/admin/courses/all/schedules
 */
const getAllAcademySchedules = async (req, res) => {
  try {
    const schedules = await CourseSchedule.findAll({
      where: { tenant_id: req.tenant.id },
      include: [
        { model: User, as: 'instructor', attributes: ['id', 'name', 'avatar_url'] },
        { model: Course, as: 'course', attributes: ['id', 'title'] }
      ],
      order: [['day_of_week', 'ASC'], ['start_time', 'ASC']]
    });
    res.json({ success: true, schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch all schedules.' });
  }
};

/**
 * POST /api/admin/courses/:courseId/schedules
 */
const createCourseSchedule = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { instructor_id, day_of_week, start_time, end_time, room_name } = req.body;

    // Support both single day (string) and multiple days (array)
    const days = Array.isArray(day_of_week) ? day_of_week : [day_of_week];
    
    const schedules = [];
    for (const day of days) {
      const schedule = await CourseSchedule.create({
        tenant_id: req.tenant.id,
        course_id: courseId,
        instructor_id,
        day_of_week: day,
        start_time,
        end_time,
        room_name
      });
      schedules.push(schedule);
    }

    res.status(201).json({ success: true, message: `${schedules.length} slots created.`, schedules });
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ success: false, message: 'Failed to create schedule.' });
  }
};

/**
 * DELETE /api/admin/schedules/:id
 */
const deleteSchedule = async (req, res) => {
  try {
    const schedule = await CourseSchedule.findOne({
      where: { id: req.params.id, tenant_id: req.tenant.id }
    });

    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found.' });

    await schedule.destroy();
    res.json({ success: true, message: 'Schedule deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete schedule.' });
  }
};

module.exports = {
  getCourseSchedules,
  getAllAcademySchedules,
  createCourseSchedule,
  deleteSchedule
};
