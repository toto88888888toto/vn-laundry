// Demo / seed catalogue used by the local data service and mirrored in
// supabase/migrations/seed.sql. Prices are examples only — the admin edits
// them through Settings; nothing here is hard-coded into components.

export const SERVICES = [
  {
    id: 'svc-self-wash',
    type: 'self_service',
    name_en: 'Self-Service Wash',
    name_lo: 'ຊັກເອງ',
    name_zh: '自助洗衣',
    desc_en: 'Wash your clothes yourself',
    desc_lo: 'ຊັກຜ້າຂອງທ່ານເອງ',
    desc_zh: '自己动手洗涤衣物',
    pricing_method: 'per_machine',
    price: 0,
    duration: 40,
    active: true,
    self_options: ['wash', 'dry', 'wash_dry'],
  },
  {
    id: 'svc-wash',
    type: 'laundry',
    name_en: 'Wash',
    name_lo: 'ຊັກ',
    name_zh: '洗涤',
    desc_en: 'Machine wash',
    desc_lo: 'ຊັກດ້ວຍເຄື່ອງ',
    desc_zh: '机洗',
    pricing_method: 'per_piece',
    price: 0,
    duration: 1440,
    active: true,
  },
  {
    id: 'svc-wash-dry',
    type: 'laundry',
    name_en: 'Wash + Dry',
    name_lo: 'ຊັກ + ອົບ',
    name_zh: '洗涤+烘干',
    desc_en: 'Wash and tumble dry',
    desc_lo: 'ຊັກ ແລະ ອົບແຫ້ງ',
    desc_zh: '洗涤并烘干',
    pricing_method: 'per_piece',
    price: 0,
    duration: 1440,
    active: true,
  },
  {
    id: 'svc-wash-dry-fold',
    type: 'laundry',
    name_en: 'Wash + Dry + Fold',
    name_lo: 'ຊັກ + ອົບ + ພັບ',
    name_zh: '洗涤+烘干+叠衣',
    desc_en: 'Washed, dried and neatly folded',
    desc_lo: 'ຊັກ, ອົບ ແລະ ພັບຢ່າງເປັນລະບຽບ',
    desc_zh: '洗涤、烘干并整齐叠好',
    pricing_method: 'per_piece',
    price: 0,
    duration: 1440,
    active: true,
  },
  {
    id: 'svc-wash-iron',
    type: 'laundry',
    name_en: 'Wash + Iron',
    name_lo: 'ຊັກ + ລີດ',
    name_zh: '洗涤+熨烫',
    desc_en: 'Washed and ironed',
    desc_lo: 'ຊັກ ແລະ ລີດ',
    desc_zh: '洗涤并熨烫',
    pricing_method: 'per_piece',
    price: 0,
    duration: 1440,
    active: true,
  },
  {
    id: 'svc-full',
    type: 'laundry',
    name_en: 'Wash + Dry + Fold + Iron',
    name_lo: 'ຊັກ + ອົບ + ພັບ + ລີດ',
    name_zh: '洗涤+烘干+叠衣+熨烫',
    desc_en: 'The complete package',
    desc_lo: 'ຊຸດຄົບວົງຈອນ',
    desc_zh: '全套服务',
    pricing_method: 'per_piece',
    price: 0,
    duration: 2880,
    active: true,
  },
  {
    id: 'svc-iron',
    type: 'iron_only',
    name_en: 'Iron Only',
    name_lo: 'ລີດຢ່າງດຽວ',
    name_zh: '仅熨烫',
    desc_en: 'Ironing service only',
    desc_lo: 'ບໍລິການລີດຜ້າຢ່າງດຽວ',
    desc_zh: '仅提供熨烫服务',
    pricing_method: 'per_piece',
    price: 0,
    duration: 720,
    active: true,
  },
];

export const MACHINES = [
  {
    id: 'm-small',
    name_en: 'Small Machine',
    name_lo: 'ເຄື່ອງນ້ອຍ',
    name_zh: '小型洗衣机',
    wash_price: 15000,
    dry_price: 15000,
    max_weight: 7,
    duration: 35,
    active: true,
  },
  {
    id: 'm-medium',
    name_en: 'Medium Machine',
    name_lo: 'ເຄື່ອງກາງ',
    name_zh: '中型洗衣机',
    wash_price: 25000,
    dry_price: 20000,
    max_weight: 12,
    duration: 40,
    active: true,
  },
  {
    id: 'm-large',
    name_en: 'Large Machine',
    name_lo: 'ເຄື່ອງໃຫຍ່',
    name_zh: '大型洗衣机',
    wash_price: 40000,
    dry_price: 30000,
    max_weight: 18,
    duration: 45,
    active: true,
  },
];

export const CATEGORIES = [
  { id: 'cat-men', key: 'men', name_en: 'Men', name_lo: 'ຜູ້ຊາຍ', name_zh: '男装', icon: 'User', order: 1, active: true },
  { id: 'cat-women', key: 'women', name_en: 'Women', name_lo: 'ຜູ້ຍິງ', name_zh: '女装', icon: 'User', order: 2, active: true },
  { id: 'cat-kids', key: 'kids', name_en: 'Kids', name_lo: 'ເດັກນ້ອຍ', name_zh: '儿童', icon: 'Baby', order: 3, active: true },
  { id: 'cat-baby', key: 'baby', name_en: 'Baby', name_lo: 'ເດັກອ່ອນ', name_zh: '婴儿', icon: 'Baby', order: 4, active: true },
  { id: 'cat-household', key: 'household', name_en: 'Household', name_lo: 'ຂອງໃຊ້ໃນເຮືອນ', name_zh: '家居用品', icon: 'Home', order: 5, active: true },
  { id: 'cat-other', key: 'other', name_en: 'Other', name_lo: 'ອື່ນໆ', name_zh: '其他', icon: 'Shirt', order: 6, active: true },
];

// helper to build an item row concisely
const item = (id, cat, en, lo, zh, wash, iron, order) => ({
  id,
  category_id: cat,
  name_en: en,
  name_lo: lo,
  name_zh: zh,
  wash_price: wash,
  dry_price: 0,
  iron_price: iron,
  active: true,
  order,
});

export const CLOTHING_ITEMS = [
  // Men
  item('it-m-tshirt', 'cat-men', 'T-Shirt', 'ເສື້ອຢືດ', 'T恤', 5000, 3000, 1),
  item('it-m-polo', 'cat-men', 'Polo Shirt', 'ເສື້ອໂປໂລ', 'Polo衫', 6000, 3000, 2),
  item('it-m-shirt', 'cat-men', 'Shirt', 'ເສື້ອເຊີ້ດ', '衬衫', 7000, 4000, 3),
  item('it-m-trousers', 'cat-men', 'Trousers', 'ໂສ້ງຂາຍາວ', '长裤', 8000, 4000, 4),
  item('it-m-jeans', 'cat-men', 'Jeans', 'ໂສ້ງຢີນ', '牛仔裤', 10000, 4000, 5),
  item('it-m-shorts', 'cat-men', 'Shorts', 'ໂສ້ງຂາສັ້ນ', '短裤', 6000, 3000, 6),
  item('it-m-underwear', 'cat-men', 'Underwear', 'ຊຸດຊັ້ນໃນ', '内衣裤', 3000, 0, 7),
  item('it-m-jacket', 'cat-men', 'Jacket', 'ເສື້ອກັນໜາວ', '外套', 15000, 6000, 8),
  item('it-m-suit', 'cat-men', 'Suit', 'ຊຸດສູດ', '西装', 30000, 15000, 9),
  item('it-m-sweater', 'cat-men', 'Sweater', 'ເສື້ອກັນໜາວໄໝພົມ', '毛衣', 12000, 5000, 10),

  // Women
  item('it-w-tshirt', 'cat-women', 'T-Shirt', 'ເສື້ອຢືດ', 'T恤', 5000, 3000, 1),
  item('it-w-blouse', 'cat-women', 'Blouse', 'ເສື້ອແພ', '女式衬衫', 7000, 4000, 2),
  item('it-w-dress', 'cat-women', 'Dress', 'ຊຸດເດຣສ', '连衣裙', 15000, 8000, 3),
  item('it-w-skirt', 'cat-women', 'Skirt', 'ກະໂປ່ງ', '裙子', 8000, 4000, 4),
  item('it-w-trousers', 'cat-women', 'Trousers', 'ໂສ້ງຂາຍາວ', '长裤', 8000, 4000, 5),
  item('it-w-jeans', 'cat-women', 'Jeans', 'ໂສ້ງຢີນ', '牛仔裤', 10000, 4000, 6),
  item('it-w-underwear', 'cat-women', 'Underwear', 'ຊຸດຊັ້ນໃນ', '内衣裤', 3000, 0, 7),
  item('it-w-jacket', 'cat-women', 'Jacket', 'ເສື້ອກັນໜາວ', '外套', 15000, 6000, 8),
  item('it-w-sinh', 'cat-women', 'Traditional Skirt (Sinh)', 'ສິ້ນ', '传统筒裙（Sinh）', 20000, 10000, 9),

  // Kids
  item('it-k-tshirt', 'cat-kids', 'T-Shirt', 'ເສື້ອຢືດ', 'T恤', 4000, 2000, 1),
  item('it-k-shirt', 'cat-kids', 'Shirt', 'ເສື້ອເຊີ້ດ', '衬衫', 5000, 3000, 2),
  item('it-k-dress', 'cat-kids', 'Dress', 'ຊຸດເດຣສ', '连衣裙', 8000, 4000, 3),
  item('it-k-trousers', 'cat-kids', 'Trousers', 'ໂສ້ງ', '长裤', 5000, 3000, 4),
  item('it-k-uniform', 'cat-kids', 'School Uniform', 'ຊຸດນັກຮຽນ', '校服', 8000, 4000, 5),

  // Baby
  item('it-b-shirt', 'cat-baby', 'Baby Shirt', 'ເສື້ອເດັກອ່ອນ', '婴儿上衣', 3000, 0, 1),
  item('it-b-trousers', 'cat-baby', 'Baby Trousers', 'ໂສ້ງເດັກອ່ອນ', '婴儿裤', 3000, 0, 2),
  item('it-b-blanket', 'cat-baby', 'Baby Blanket', 'ຜ້າຫົ່ມເດັກອ່ອນ', '婴儿毯', 8000, 0, 3),
  item('it-b-towel', 'cat-baby', 'Baby Towel', 'ຜ້າເຊັດເດັກອ່ອນ', '婴儿毛巾', 4000, 0, 4),

  // Household
  item('it-h-bedsheet', 'cat-household', 'Bedsheet', 'ຜ້າປູບ່ອນ', '床单', 15000, 8000, 1),
  item('it-h-blanket', 'cat-household', 'Blanket', 'ຜ້າຫົ່ມ', '毛毯', 25000, 0, 2),
  item('it-h-pillowcase', 'cat-household', 'Pillowcase', 'ປອກໝອນ', '枕套', 5000, 3000, 3),
  item('it-h-towel', 'cat-household', 'Towel', 'ຜ້າເຊັດໂຕ', '毛巾', 8000, 0, 4),
  item('it-h-curtain', 'cat-household', 'Curtain', 'ຜ້າກັ້ງ', '窗帘', 30000, 15000, 5),
  item('it-h-tablecloth', 'cat-household', 'Tablecloth', 'ຜ້າປູໂຕະ', '桌布', 12000, 6000, 6),

  // Other
  item('it-o-other', 'cat-other', 'Other Item', 'ລາຍການອື່ນ', '其他物品', 8000, 4000, 1),
];

export const EXTRA_SERVICES = [
  { id: 'ex-express', key: 'express', name_en: 'Express Service', name_lo: 'ບໍລິການດ່ວນ', name_zh: '加急服务', price: 30000, pricing_method: 'fixed', active: true },
  { id: 'ex-stain', key: 'stain', name_en: 'Stain Treatment', name_lo: 'ກຳຈັດຮອຍເປື້ອນ', name_zh: '去渍处理', price: 15000, pricing_method: 'fixed', active: true },
  { id: 'ex-delicate', key: 'delicate', name_en: 'Delicate Wash', name_lo: 'ຊັກຜ້າບອບບາງ', name_zh: '精细洗涤', price: 10000, pricing_method: 'fixed', active: true },
  { id: 'ex-softener', key: 'softener', name_en: 'Fabric Softener', name_lo: 'ນ້ຳຢາປັບຜ້ານຸ່ມ', name_zh: '柔顺剂', price: 5000, pricing_method: 'fixed', active: true },
  { id: 'ex-fragrance-free', key: 'fragrance_free', name_en: 'Fragrance-Free', name_lo: 'ບໍ່ໃສ່ນ້ຳຫອມ', name_zh: '无香型', price: 0, pricing_method: 'fixed', active: true },
  { id: 'ex-premium', key: 'premium', name_en: 'Premium Detergent', name_lo: 'ນ້ຳຢາຊັກພຣີມຽມ', name_zh: '高级洗涤剂', price: 10000, pricing_method: 'fixed', active: true },
  { id: 'ex-packaging', key: 'packaging', name_en: 'Special Packaging', name_lo: 'ຫຸ້ມຫໍ່ພິເສດ', name_zh: '特殊包装', price: 8000, pricing_method: 'fixed', active: true },
  { id: 'ex-hang', key: 'hang', name_en: 'Hang Clothes', name_lo: 'ແຂວນຜ້າ', name_zh: '挂烫服务', price: 5000, pricing_method: 'fixed', active: true },
];

export const PROMO_CODES = [
  {
    id: 'promo-vn10',
    code: 'VN10',
    discount_type: 'percentage',
    value: 10,
    min_order: 50000,
    max_discount: 30000,
    active: true,
    usage_limit: 1000,
    used: 0,
  },
];

// Piece / weight fallback rates for Quick Booking, per service type.
export const QUICK_RATES = {
  // laundry service quick rates
  per_piece: 6000,
  per_kg: 15000,
  iron_per_piece: 3000,
};

export const OPERATING_HOURS = [
  { day: 0, name: 'Sunday', open: false, open_time: '09:00', close_time: '17:00' },
  { day: 1, name: 'Monday', open: true, open_time: '08:00', close_time: '18:00' },
  { day: 2, name: 'Tuesday', open: true, open_time: '08:00', close_time: '18:00' },
  { day: 3, name: 'Wednesday', open: true, open_time: '08:00', close_time: '18:00' },
  { day: 4, name: 'Thursday', open: true, open_time: '08:00', close_time: '18:00' },
  { day: 5, name: 'Friday', open: true, open_time: '08:00', close_time: '18:00' },
  { day: 6, name: 'Saturday', open: true, open_time: '08:00', close_time: '17:00' },
];

export const TIME_SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

export const HOLIDAYS = [];
