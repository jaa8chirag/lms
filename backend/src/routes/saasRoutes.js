const express = require('express');
const router = express.Router();
const saasController = require('../controllers/saasController');
const { verifyToken, authorize } = require('../middlewares/authMiddleware');

// All SaaS routes are for Super Admin only
router.use(verifyToken, authorize('super_admin'));

router.get('/dashboard', saasController.getSaasDashboard);
router.get('/tenants', saasController.getAllTenants);
router.get('/tenants/:id/details', saasController.getTenantDetails);
router.put('/tenants/:id/status', saasController.updateTenantStatus);
router.delete('/tenants/:id', saasController.deleteTenant); // NEW

router.get('/plans', saasController.getPlans);
router.post('/plans', saasController.createPlan);
router.put('/plans/:id', saasController.updatePlan);

router.get('/transactions', saasController.getTransactions);
router.get('/tickets', saasController.getSupportTickets);

module.exports = router;


