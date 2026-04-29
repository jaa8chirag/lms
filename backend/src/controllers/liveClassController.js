const { LiveClass, Course } = require('../models');

/**
 * POST /api/instructor/live-classes
 * Schedule a new live session.
 */
const createLiveClass = async (req, res) => {
  try {
    const { course_id, title, description, start_time, duration_minutes, meeting_url, provider } = req.body;

    const liveClass = await LiveClass.create({
      tenant_id: req.tenant.id,
      course_id,
      instructor_id: req.user.id,
      title,
      description,
      start_time,
      duration_minutes,
      meeting_url,
      provider: provider || 'other',
      status: 'scheduled'
    });

    res.status(201).json({ success: true, message: 'Live class scheduled.', liveClass });
  } catch (error) {
    console.error('Create live class error:', error);
    res.status(500).json({ success: false, message: 'Failed to schedule live class.' });
  }
};

/**
 * GET /api/instructor/live-classes
 * Fetch all live classes for an instructor.
 */
const getInstructorLiveClasses = async (req, res) => {
  try {
    const classes = await LiveClass.findAll({
      where: { instructor_id: req.user.id, tenant_id: req.tenant.id },
      include: [{ model: Course, attributes: ['title'] }],
      order: [['start_time', 'ASC']]
    });

    res.json({ success: true, classes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch live classes.' });
  }
};

/**
 * PATCH /api/instructor/live-classes/:id/status
 * Update session status (e.g., start live, mark completed).
 */
const updateLiveClassStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const liveClass = await LiveClass.findOne({ where: { id, instructor_id: req.user.id } });
    if (!liveClass) return res.status(404).json({ success: false, message: 'Session not found.' });

    await liveClass.update({ status });
    res.json({ success: true, message: `Status updated to ${status}.`, liveClass });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Update failed.' });
  }
};

module.exports = { createLiveClass, getInstructorLiveClasses, updateLiveClassStatus };
