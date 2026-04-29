const { Notification } = require('../models');

/**
 * Creates a notification for a user.
 */
const createNotification = async (userId, title, message, type = 'info', link = null) => {
  try {
    return await Notification.create({
      user_id: userId,
      title,
      message,
      type,
      link,
      is_read: false
    });
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
};

/**
 * Notifies all students of a tenant about a new course or announcement.
 */
const notifyAllStudents = async (tenantId, title, message, link = null) => {
  try {
    const { User } = require('../models');
    const students = await User.findAll({ where: { tenant_id: tenantId, role: 'student' } });
    
    const notifications = students.map(student => ({
      user_id: student.id,
      title,
      message,
      type: 'announcement',
      link
    }));

    await Notification.bulkCreate(notifications);
  } catch (error) {
    console.error('Failed to notify all students:', error);
  }
};

module.exports = { createNotification, notifyAllStudents };
