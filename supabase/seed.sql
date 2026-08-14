-- =============================================================
-- Seed data — demo catalogue & settings
-- Prices are examples only; the admin edits them via Settings.
-- =============================================================

insert into business_settings (id, business_name_en, business_name_lo, slogan_en, slogan_lo,
  phone, email, address_en, address_lo, currency, timezone, default_language, tax_percentage,
  receipt_footer_en, receipt_footer_lo)
values (1,
  'VN Soukkaserm Phaluay Laundry', 'ຮ້ານ ສະດວກຊັກ VN ສຸກກະເສີມພາລວຍ',
  'Clean, Convenient and Fast', 'ຊັກສະອາດ ສະດວກ ວ່ອງໄວ',
  '+856 20 0000 0000', 'hello@vnlaundry.la',
  'Vientiane Capital, Lao PDR', 'ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ',
  'LAK', 'Asia/Vientiane', 'lo', 0,
  'Thank you for choosing VN Soukkaserm Phaluay Laundry!',
  'ຂອບໃຈທີ່ໃຊ້ບໍລິການ ຮ້ານ ສະດວກຊັກ VN ສຸກກະເສີມພາລວຍ!')
on conflict (id) do nothing;

insert into system_settings (id) values (1) on conflict (id) do nothing;

-- Services
insert into services (id, type, name_en, name_lo, desc_en, desc_lo, pricing_method, duration, active) values
  ('svc-self-wash','self_service','Self-Service Wash','ຊັກເອງ','Wash your clothes yourself','ຊັກຜ້າຂອງທ່ານເອງ','per_machine',40,true),
  ('svc-wash','laundry','Wash','ຊັກ','Machine wash','ຊັກດ້ວຍເຄື່ອງ','per_piece',1440,true),
  ('svc-wash-dry','laundry','Wash + Dry','ຊັກ + ອົບ','Wash and tumble dry','ຊັກ ແລະ ອົບແຫ້ງ','per_piece',1440,true),
  ('svc-wash-dry-fold','laundry','Wash + Dry + Fold','ຊັກ + ອົບ + ພັບ','Washed, dried and folded','ຊັກ, ອົບ ແລະ ພັບ','per_piece',1440,true),
  ('svc-wash-iron','laundry','Wash + Iron','ຊັກ + ລີດ','Washed and ironed','ຊັກ ແລະ ລີດ','per_piece',1440,true),
  ('svc-full','laundry','Wash + Dry + Fold + Iron','ຊັກ + ອົບ + ພັບ + ລີດ','The complete package','ຊຸດຄົບວົງຈອນ','per_piece',2880,true),
  ('svc-iron','iron_only','Iron Only','ລີດຢ່າງດຽວ','Ironing service only','ບໍລິການລີດຢ່າງດຽວ','per_piece',720,true)
on conflict (id) do nothing;

-- Machines
insert into machines (id, name_en, name_lo, wash_price, dry_price, max_weight, duration, active) values
  ('m-small','Small Machine','ເຄື່ອງນ້ອຍ',15000,15000,7,35,true),
  ('m-medium','Medium Machine','ເຄື່ອງກາງ',25000,20000,12,40,true),
  ('m-large','Large Machine','ເຄື່ອງໃຫຍ່',40000,30000,18,45,true)
on conflict (id) do nothing;

-- Categories
insert into clothing_categories (id, name_en, name_lo, icon, display_order, active) values
  ('cat-men','Men','ຜູ້ຊາຍ','User',1,true),
  ('cat-women','Women','ຜູ້ຍິງ','User',2,true),
  ('cat-kids','Kids','ເດັກນ້ອຍ','Baby',3,true),
  ('cat-baby','Baby','ເດັກອ່ອນ','Baby',4,true),
  ('cat-household','Household','ຂອງໃຊ້ໃນເຮືອນ','Home',5,true),
  ('cat-other','Other','ອື່ນໆ','Shirt',6,true)
on conflict (id) do nothing;

-- Clothing items
insert into clothing_items (id, category_id, name_en, name_lo, wash_price, iron_price, display_order, active) values
  ('it-m-tshirt','cat-men','T-Shirt','ເສື້ອຢືດ',5000,3000,1,true),
  ('it-m-polo','cat-men','Polo Shirt','ເສື້ອໂປໂລ',6000,3000,2,true),
  ('it-m-shirt','cat-men','Shirt','ເສື້ອເຊີ້ດ',7000,4000,3,true),
  ('it-m-trousers','cat-men','Trousers','ໂສ້ງຂາຍາວ',8000,4000,4,true),
  ('it-m-jeans','cat-men','Jeans','ໂສ້ງຢີນ',10000,4000,5,true),
  ('it-m-shorts','cat-men','Shorts','ໂສ້ງຂາສັ້ນ',6000,3000,6,true),
  ('it-m-underwear','cat-men','Underwear','ຊຸດຊັ້ນໃນ',3000,0,7,true),
  ('it-m-jacket','cat-men','Jacket','ເສື້ອກັນໜາວ',15000,6000,8,true),
  ('it-m-suit','cat-men','Suit','ຊຸດສູດ',30000,15000,9,true),
  ('it-m-sweater','cat-men','Sweater','ເສື້ອກັນໜາວໄໝພົມ',12000,5000,10,true),
  ('it-w-tshirt','cat-women','T-Shirt','ເສື້ອຢືດ',5000,3000,1,true),
  ('it-w-blouse','cat-women','Blouse','ເສື້ອແພ',7000,4000,2,true),
  ('it-w-dress','cat-women','Dress','ຊຸດເດຣສ',15000,8000,3,true),
  ('it-w-skirt','cat-women','Skirt','ກະໂປ່ງ',8000,4000,4,true),
  ('it-w-trousers','cat-women','Trousers','ໂສ້ງຂາຍາວ',8000,4000,5,true),
  ('it-w-jeans','cat-women','Jeans','ໂສ້ງຢີນ',10000,4000,6,true),
  ('it-w-underwear','cat-women','Underwear','ຊຸດຊັ້ນໃນ',3000,0,7,true),
  ('it-w-jacket','cat-women','Jacket','ເສື້ອກັນໜາວ',15000,6000,8,true),
  ('it-w-sinh','cat-women','Traditional Skirt (Sinh)','ສິ້ນ',20000,10000,9,true),
  ('it-k-tshirt','cat-kids','T-Shirt','ເສື້ອຢືດ',4000,2000,1,true),
  ('it-k-shirt','cat-kids','Shirt','ເສື້ອເຊີ້ດ',5000,3000,2,true),
  ('it-k-dress','cat-kids','Dress','ຊຸດເດຣສ',8000,4000,3,true),
  ('it-k-trousers','cat-kids','Trousers','ໂສ້ງ',5000,3000,4,true),
  ('it-k-uniform','cat-kids','School Uniform','ຊຸດນັກຮຽນ',8000,4000,5,true),
  ('it-b-shirt','cat-baby','Baby Shirt','ເສື້ອເດັກອ່ອນ',3000,0,1,true),
  ('it-b-trousers','cat-baby','Baby Trousers','ໂສ້ງເດັກອ່ອນ',3000,0,2,true),
  ('it-b-blanket','cat-baby','Baby Blanket','ຜ້າຫົ່ມເດັກອ່ອນ',8000,0,3,true),
  ('it-b-towel','cat-baby','Baby Towel','ຜ້າເຊັດເດັກອ່ອນ',4000,0,4,true),
  ('it-h-bedsheet','cat-household','Bedsheet','ຜ້າປູບ່ອນ',15000,8000,1,true),
  ('it-h-blanket','cat-household','Blanket','ຜ້າຫົ່ມ',25000,0,2,true),
  ('it-h-pillowcase','cat-household','Pillowcase','ປອກໝອນ',5000,3000,3,true),
  ('it-h-towel','cat-household','Towel','ຜ້າເຊັດໂຕ',8000,0,4,true),
  ('it-h-curtain','cat-household','Curtain','ຜ້າກັ້ງ',30000,15000,5,true),
  ('it-h-tablecloth','cat-household','Tablecloth','ຜ້າປູໂຕະ',12000,6000,6,true),
  ('it-o-other','cat-other','Other Item','ລາຍການອື່ນ',8000,4000,1,true)
on conflict (id) do nothing;

-- Extra services
insert into extra_services (id, key, name_en, name_lo, price, pricing_method, active) values
  ('ex-express','express','Express Service','ບໍລິການດ່ວນ',30000,'fixed',true),
  ('ex-stain','stain','Stain Treatment','ກຳຈັດຮອຍເປື້ອນ',15000,'fixed',true),
  ('ex-delicate','delicate','Delicate Wash','ຊັກຜ້າບອບບາງ',10000,'fixed',true),
  ('ex-softener','softener','Fabric Softener','ນ້ຳຢາປັບຜ້ານຸ່ມ',5000,'fixed',true),
  ('ex-fragrance-free','fragrance_free','Fragrance-Free','ບໍ່ໃສ່ນ້ຳຫອມ',0,'fixed',true),
  ('ex-premium','premium','Premium Detergent','ນ້ຳຢາຊັກພຣີມຽມ',10000,'fixed',true),
  ('ex-packaging','packaging','Special Packaging','ຫຸ້ມຫໍ່ພິເສດ',8000,'fixed',true),
  ('ex-hang','hang','Hang Clothes','ແຂວນຜ້າ',5000,'fixed',true)
on conflict (id) do nothing;

-- Promo
insert into promo_codes (code, discount_type, value, min_order, max_discount, active, usage_limit)
values ('VN10','percentage',10,50000,30000,true,1000)
on conflict (code) do nothing;

-- Operating hours (Sun closed)
insert into operating_hours (day, is_open, open_time, close_time) values
  (0,false,'09:00','17:00'),
  (1,true,'08:00','18:00'),
  (2,true,'08:00','18:00'),
  (3,true,'08:00','18:00'),
  (4,true,'08:00','18:00'),
  (5,true,'08:00','18:00'),
  (6,true,'08:00','17:00')
on conflict do nothing;
