import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import {
  adminListBookings, updateStatus, updatePayment, updateActuals,
} from '../controllers/adminController.js';

const router = Router();

// All admin routes require an authenticated staff/manager/super_admin.
const staff = requireRole('super_admin', 'manager', 'staff', 'driver');
const manager = requireRole('super_admin', 'manager');

router.get('/bookings', staff, adminListBookings);
router.post('/bookings/:id/status', staff, updateStatus);
router.post('/bookings/:id/payment', manager, updatePayment);
router.post('/bookings/:id/actuals', staff, updateActuals);

export default router;
