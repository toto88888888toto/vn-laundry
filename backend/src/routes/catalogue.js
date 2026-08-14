import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase.js';

const router = Router();

// Public catalogue (services, items, settings) for the booking screens.
router.get('/', async (req, res, next) => {
  try {
    const [biz, sys, services, machines, cats, items, extras] = await Promise.all([
      supabaseAdmin.from('business_settings').select('*').single(),
      supabaseAdmin.from('system_settings').select('*').single(),
      supabaseAdmin.from('services').select('*').eq('active', true),
      supabaseAdmin.from('machines').select('*').eq('active', true),
      supabaseAdmin.from('clothing_categories').select('*').eq('active', true).order('display_order'),
      supabaseAdmin.from('clothing_items').select('*').eq('active', true),
      supabaseAdmin.from('extra_services').select('*').eq('active', true),
    ]);
    res.json({
      businessSettings: biz.data,
      systemSettings: sys.data,
      services: services.data || [],
      machines: machines.data || [],
      categories: cats.data || [],
      clothingItems: items.data || [],
      extraServices: extras.data || [],
    });
  } catch (e) {
    next(e);
  }
});

export default router;
