// Default business settings. In production these come from the
// `business_settings` table and are editable by admins. This object is the
// fallback / seed and the single source of truth for business info — never
// hard-code business details inside components.
export const DEFAULT_BUSINESS_SETTINGS = {
  business_name_en: 'VN Soukkaserm Phaluay Laundry',
  business_name_lo: 'ຮ້ານ ສະດວກຊັກ VN ສຸກກະເສີມພາລວຍ',
  business_name_zh: 'VN Soukkaserm Phaluay 洗衣店',
  slogan_en: 'Clean, Convenient and Fast',
  slogan_lo: 'ຊັກສະອາດ ສະດວກ ວ່ອງໄວ',
  slogan_zh: '干净、方便、快捷',
  logo_url: '/logo.png',
  phone: '+856 20 0000 0000',
  email: 'hello@vnlaundry.la',
  address_en: 'Vientiane Capital, Lao PDR',
  address_lo: 'ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ',
  address_zh: '老挝万象',
  facebook_url: '',
  whatsapp_number: '',
  google_maps_url: '',
  currency: 'LAK',
  timezone: 'Asia/Vientiane',
  default_language: 'lo',
  tax_percentage: 0,
  receipt_footer_en: 'Thank you for choosing VN Soukkaserm Phaluay Laundry!',
  receipt_footer_lo: 'ຂອບໃຈທີ່ໃຊ້ບໍລິການ ຮ້ານ ສະດວກຊັກ VN ສຸກກະເສີມພາລວຍ!',
  receipt_footer_zh: '感谢您选择 VN Soukkaserm Phaluay 洗衣店！',
};

// Toggles that live in system_settings (admin-controlled).
export const DEFAULT_SYSTEM_SETTINGS = {
  guest_booking_enabled: true,
  account_required: false,
  pickup_enabled: true,
  delivery_enabled: true,
  self_service_enabled: true,
  ironing_enabled: true,
  express_enabled: true,
  piece_booking_enabled: true,
  weight_booking_enabled: true,
  minimum_order: 0,
  max_advance_booking_days: 30,
  allow_customer_cancellation: true,
  cancellation_deadline_hours: 6,
  pickup_fee: 20000,
  delivery_fee: 20000,
  express_fee: 30000,
  free_delivery_threshold: 300000,
};
