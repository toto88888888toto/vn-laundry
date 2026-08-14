import { Router } from 'express';
import {
  postBooking, trackBooking, getBooking, listBookings, cancelBooking,
} from '../controllers/bookingController.js';

const router = Router();

router.post('/', postBooking);           // create booking (guest or user)
router.get('/track', trackBooking);      // public tracking by number + phone
router.get('/', listBookings);           // list by phone or customerId
router.get('/:id', getBooking);          // single booking
router.post('/:id/cancel', cancelBooking);

export default router;
