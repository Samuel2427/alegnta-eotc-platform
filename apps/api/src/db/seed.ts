import type { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../auth/crypto.js';

export function seedDatabase(db: DatabaseSync): void {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM dioceses').get() as { count: number };
  if (existing.count > 0) return;

  const now = new Date().toISOString();

  // 1. Dioceses
  const insertDiocese = db.prepare(`
    INSERT INTO dioceses (id, name, name_am, region, archbishop_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const dioceses = [
    ['dio-addis', 'Addis Ababa Diocese', 'የአዲስ አበባ ሀገረ ስብከት', 'Addis Ababa', 'His Grace Abune Henok', now],
    ['dio-gondar', 'Central Gondar Diocese', 'የማዕከላዊ ጎንደር ሀገረ ስብከት', 'Amhara', 'His Grace Abune Yohannes', now],
    ['dio-bahirdar', 'Bahir Dar Diocese', 'የባሕር ዳር ሀገረ ስብከት', 'Amhara', 'His Grace Abune Abraham', now],
    ['dio-hawassa', 'Sidama & Hawassa Diocese', 'የሲዳማ እና ሐዋሳ ሀገረ ስብከት', 'Sidama', 'His Grace Abune Yosef', now],
  ];
  for (const d of dioceses) insertDiocese.run(...d);

  // 2. Parishes
  const insertParish = db.prepare(`
    INSERT INTO parishes (id, diocese_id, name, name_am, city, tabot_name, priest_in_charge, member_count, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const parishes = [
    ['par-trinity', 'dio-addis', 'Menbere Tsebaot Holy Trinity Cathedral', 'መንበረ ጸባዖት ቅድስት ሥላሴ ካቴድራል', 'Addis Ababa', 'Holy Trinity (ቅድስት ሥላሴ)', 'Like Kahinat Kesis Berhanu', 14200, now],
    ['par-bole-medhanialem', 'dio-addis', 'Bole Medhanialem Cathedral', 'ቦሌ መድኃኔዓለም ካቴድራል', 'Addis Ababa', 'Medhanialem (መድኃኔዓለም)', 'Megabi Mistir Kesis Alemayehu', 18500, now],
    ['par-entoto-raguel', 'dio-addis', 'Entoto St. Raguel Church', 'እንጦጦ ቅዱስ ራጉኤል ቤተ ክርስቲያን', 'Addis Ababa', 'Archangel Raguel (ቅዱስ ራጉኤል)', 'Kesis Mulugeta Tadesse', 6400, now],
    ['par-gondar-selassie', 'dio-gondar', 'Debre Birhan Selassie Church', 'ደብረ ብርሃን ሥላሴ ቤተ ክርስቲያን', 'Gondar', 'Holy Trinity (ቅድስት ሥላሴ)', 'Like Hiruyan Abba Mekonnen', 9100, now],
    ['par-bahirdar-giorgis', 'dio-bahirdar', 'St. George Cathedral Bahir Dar', 'ባሕር ዳር ቅዱስ ጊዮርጊስ ካቴድራል', 'Bahir Dar', 'St. George (ቅዱስ ጊዮርጊስ)', 'Kesis Tesfaye Worku', 11300, now],
    ['par-hawassa-gabriel', 'dio-hawassa', 'Hawassa St. Gabriel Cathedral', 'ሐዋሳ ቅዱስ ገብርኤል ካቴድራል', 'Hawassa', 'Archangel Gabriel (ቅዱስ ገብርኤል)', 'Kesis Ephrem Bekele', 12800, now],
  ];
  for (const p of parishes) insertParish.run(...p);

  // 3. Demo Users (default password: Password123!)
  const passwordHash = hashPassword('Password123!');
  const insertUser = db.prepare(`
    INSERT INTO users (id, full_name, full_name_am, email, phone, password_hash, role, diocese_id, parish_id, preferred_language, monthly_tithe_commitment_etb, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const users = [
    ['usr-national', 'Megabi Haddis Tewodros Abebe', 'መጋቤ ሐዲስ ቴዎድሮስ አበበ', 'admin@alegnta.org', '+251911200001', passwordHash, 'NATIONAL_ADMIN', 'dio-addis', 'par-trinity', 'am', 2500, now],
    ['usr-parish', 'Kesis Getachew Hailu', 'ቀሲስ ጌታቸው ኃይሉ', 'parish@alegnta.org', '+251911200002', passwordHash, 'PARISH_ADMIN', 'dio-addis', 'par-trinity', 'am', 1500, now],
    ['usr-teacher', 'Diakon Dawit Bekele', 'ዲያቆን ዳዊት በቀለ', 'teacher@alegnta.org', '+251911200003', passwordHash, 'TEACHER', 'dio-addis', 'par-bole-medhanialem', 'am', 800, now],
    ['usr-member', 'Selamawit Tadesse', 'ሰላማዊት ታደሰ', 'member@alegnta.org', '+251911200004', passwordHash, 'MEMBER', 'dio-addis', 'par-trinity', 'am', 1500, now],
    ['usr-student2', 'Yared Alemu', 'ያሬድ ዓለሙ', 'yared@alegnta.org', '+251911200005', passwordHash, 'MEMBER', 'dio-addis', 'par-bole-medhanialem', 'en', 1000, now],
  ];
  for (const u of users) insertUser.run(...u);

  // 4. Historical Contributions (Tithe, Offering, Vow, Building)
  const insertContribution = db.prepare(`
    INSERT INTO contributions (id, user_id, donor_name, parish_id, type, amount_etb, payment_method, payment_reference, receipt_code, ethiopian_date, ethiopian_month_key, vow_purpose, notes, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?)
  `);
  const contributions = [
    ['con-1', 'usr-member', 'Selamawit Tadesse', 'par-trinity', 'TITHE', 1500, 'TELEBIRR', 'TB-8841201', 'EOTC-2019-8841', 'መስከረም 15፣ 2019 ዓ.ም.', '2019-01', null, 'Monthly Asrat for Meskerem', '2026-09-25T09:15:00.000Z'],
    ['con-2', 'usr-member', 'Selamawit Tadesse', 'par-trinity', 'TITHE', 1500, 'TELEBIRR', 'TB-8910322', 'EOTC-2019-8910', 'ጥቅምት 14፣ 2019 ዓ.ም.', '2019-02', null, 'Monthly Asrat for Tikimt', '2026-10-24T10:12:00.000Z'],
    ['con-3', 'usr-member', 'Selamawit Tadesse', 'par-trinity', 'OFFERING', 500, 'CBE_BIRR', 'CBE-772190', 'EOTC-2019-9004', 'ኅዳር 12፣ 2019 ዓ.ም.', '2019-03', null, 'Feast of St. Michael Mebea', '2026-11-21T08:30:00.000Z'],
    ['con-4', 'usr-member', 'Selamawit Tadesse', 'par-trinity', 'TITHE', 1500, 'CHAPA', 'CHP-440219', 'EOTC-2019-9115', 'ኅዳር 28፣ 2019 ዓ.ም.', '2019-03', null, 'Monthly Asrat for Hidar', '2026-12-07T11:00:00.000Z'],
    ['con-5', 'usr-student2', 'Yared Alemu', 'par-bole-medhanialem', 'TITHE', 2000, 'TELEBIRR', 'TB-5519201', 'EOTC-2019-9140', 'ጥቅምት 20፣ 2019 ዓ.ም.', '2019-02', null, 'Monthly Asrat', '2026-10-30T14:20:00.000Z'],
    ['con-6', 'usr-student2', 'Yared Alemu', 'par-bole-medhanialem', 'VOW', 3500, 'BANK_TRANSFER', 'CBE-9920114', 'EOTC-2019-9188', 'ኅዳር 19፣ 2019 ዓ.ም.', '2019-03', 'St. Gabriel Tsion Feast Vow', 'Thanksgiving Silet', '2026-11-28T07:45:00.000Z'],
    ['con-7', 'usr-national', 'Megabi Haddis Tewodros Abebe', 'par-trinity', 'BUILDING', 5000, 'CBE_BIRR', 'CBE-663109', 'EOTC-2019-9210', 'ኅዳር 22፣ 2019 ዓ.ም.', '2019-03', null, 'Parish Library & Abinet Hall Construction', '2026-12-01T13:10:00.000Z'],
    ['con-8', 'usr-parish', 'Kesis Getachew Hailu', 'par-gondar-selassie', 'OFFERING', 1200, 'TELEBIRR', 'TB-3391002', 'EOTC-2019-9254', 'ኅዳር 25፣ 2019 ዓ.ም.', '2019-03', null, 'Incense & Beeswax Candle Offering', '2026-12-04T09:00:00.000Z'],
  ];
  for (const c of contributions) insertContribution.run(...c);

  // 5. Charity Campaigns, Donations & Disbursements
  const insertCampaign = db.prepare(`
    INSERT INTO charity_campaigns (id, parish_id, diocese_id, title, title_am, description, description_am, category, target_amount_etb, raised_amount_etb, disbursed_amount_etb, beneficiary_count, status, verified_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
  `);
  const campaigns = [
    [
      'cam-abinet',
      'par-gondar-selassie',
      'dio-gondar',
      'Abinet Traditional School Scholars Meals & Books',
      'ለአብነት ትምህርት ቤት ተማሪዎች የምግብና የመጻሕፍት ድጋፍ',
      'Supporting 180 traditional Ge’ez, Zema, and Qene students in Central Gondar parishes with daily nourishment, parchment prayer books, and winter blankets.',
      'በማዕከላዊ ጎንደር አጥቢያዎች ለሚማሩ 180 የግዕዝ፣ የዜማና የቅኔ አብነት ተማሪዎች የዕለት ምግብ፣ መጻሕፍትና ብርድ ልብስ ድጋፍ።',
      'ABINET_EDUCATION',
      450000,
      312500,
      210000,
      180,
      'Central Gondar Diocese Audit Committee',
      '2026-10-05T08:00:00.000Z',
    ],
    [
      'cam-clergy',
      'par-trinity',
      'dio-addis',
      'Retired Clergy & Elders Monthly Pension Aid',
      'ለአረጋውያን ካህናትና አገልጋዮች ወርሃዊ የኑሮ ድጋፍ',
      'Providing dignified monthly living stipends and healthcare coverage for 65 retired rural priests and deacons who served the Church for over 35 years.',
      'ከ35 ዓመታት በላይ ቤተ ክርስቲያንን ላገለገሉ 65 አረጋውያን ካህናትና ዲያቆናት ወርሃዊ የኑሮና የሕክምና ድጋፍ።',
      'CLERGY_ELDER_CARE',
      600000,
      468000,
      340000,
      65,
      'Patriarchate Welfare & Stewardship Office',
      '2026-09-20T08:00:00.000Z',
    ],
    [
      'cam-orphan',
      'par-hawassa-gabriel',
      'dio-hawassa',
      'Parish Orphan & Widow Family Support Fund',
      'በአጥቢያው ለሚገኙ ወላጅ አልባ ሕጻናትና አረጋውያን ድጋፍ',
      'School uniforms, nutrition baskets, and rent assistance for 95 vulnerable families registered through Hawassa St. Gabriel Parish Charity Committee.',
      'በሐዋሳ ቅዱስ ገብርኤል አጥቢያ በጎ አድራጎት ኮሚቴ ለተመዘገቡ 95 ቤተሰቦች የትምህርት ቁሳቁስ፣ የምግብ እህልና የቤት ኪራይ ድጋፍ።',
      'ORPHAN_FAMILY_AID',
      350000,
      224000,
      150000,
      95,
      'Hawassa St. Gabriel Parish Council',
      '2026-10-18T08:00:00.000Z',
    ],
    [
      'cam-relief',
      'par-bahirdar-giorgis',
      'dio-bahirdar',
      'Rural Parish Emergency Grain & Clean Water Relief',
      'ለገጠር አጥቢያዎች የአስቸኳይ እህልና ንጹሕ ውኃ ድጋፍ',
      'Rapid humanitarian response delivering grain and solar water pumps to three rural Lake Tana island & shoreline parishes.',
      'በጣና ሐይቅ ዙሪያ ለሚገኙ ሦስት የገጠር አጥቢያዎች የምግብ እህልና የንጹሕ ውኃ ፓምፕ አቅርቦት።',
      'EMERGENCY_RELIEF',
      500000,
      195000,
      100000,
      420,
      'Bahir Dar Diocese Relief Board',
      '2026-11-10T08:00:00.000Z',
    ],
  ];
  for (const cam of campaigns) insertCampaign.run(...cam);

  const insertDonation = db.prepare(`
    INSERT INTO charity_donations (id, campaign_id, user_id, donor_name, amount_etb, payment_method, receipt_code, ethiopian_date, message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertDonation.run('don-1', 'cam-abinet', 'usr-member', 'Selamawit Tadesse', 2500, 'TELEBIRR', 'EOTC-CHR-2019-101', 'ኅዳር 10፣ 2019 ዓ.ም.', 'May God bless the Abinet students', '2026-11-19T10:00:00.000Z');
  insertDonation.run('don-2', 'cam-clergy', 'usr-national', 'Megabi Haddis Tewodros Abebe', 5000, 'CBE_BIRR', 'EOTC-CHR-2019-102', 'ኅዳር 18፣ 2019 ዓ.ም.', 'In honor of our elder fathers', '2026-11-27T11:30:00.000Z');
  insertDonation.run('don-3', 'cam-orphan', 'usr-student2', 'Yared Alemu', 1500, 'CHAPA', 'EOTC-CHR-2019-103', 'ኅዳር 24፣ 2019 ዓ.ም.', 'For the children at Hawassa', '2026-12-03T15:00:00.000Z');

  const insertDisbursement = db.prepare(`
    INSERT INTO charity_disbursements (id, campaign_id, amount_etb, recipient_group, purpose, approved_by, reference_doc, ethiopian_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertDisbursement.run('dis-1', 'cam-abinet', 210000, 'Debre Birhan & Lideta Abinet Schools (180 students)', 'Teff grain (45 quintals), cooking oil, and 180 Dawit psalters', 'Abba Mekonnen & Parish Audit Board', 'AUD-GND-2019-042', 'ኅዳር 15፣ 2019 ዓ.ም.', '2026-11-24T14:00:00.000Z');
  insertDisbursement.run('dis-2', 'cam-clergy', 340000, '65 Retired Clergy Households', 'Monthly living stipends & St. Paul Hospital medical vouchers (Meskerem-Hidar)', 'Kesis Berhanu & Patriarchate Welfare', 'AUD-ADD-2019-118', 'ኅዳር 20፣ 2019 ዓ.ም.', '2026-11-29T16:00:00.000Z');
  insertDisbursement.run('dis-3', 'cam-orphan', 150000, '95 Registered Parish Families in Hawassa', 'School exercise books, uniforms, and quarterly food baskets', 'Kesis Ephrem Bekele', 'AUD-HWS-2019-019', 'ኅዳር 21፣ 2019 ዓ.ም.', '2026-11-30T10:00:00.000Z');

  // 6. Sunday School Courses, Lessons & Quizzes
  const insertCourse = db.prepare(`
    INSERT INTO courses (id, track, level, age_group, min_age, max_age, title, title_am, description, description_am, instructor_name, parish_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const courses = [
    [
      'crs-children-mezmur',
      'MEZMUR',
      'BEGINNER',
      'CHILDREN',
      5,
      11,
      'Children’s Bible Stories & Joyful Sunday Hymns (Ages 5–11)',
      'የሕጻናት የመጽሐፍ ቅዱስ ታሪኮች እና መዝሙራት (ከ5–11 ዓመት)',
      'Simple, joyful songs and stories of Creation, Noah, David, and Guardian Angels tailored for young children.',
      'ስለ ፍጥረት፣ ኖኅ፣ ቅዱስ ዳዊት እና ቅዱሳን መላእክት ለሕጻናት በቀላሉ የተዘጋጁ ታሪኮችና መዝሙራት።',
      'Memhirt Tigist Haile',
      'par-trinity',
      now,
    ],
    [
      'crs-dogma',
      'DOGMA',
      'BEGINNER',
      'YOUTH',
      12,
      18,
      'Foundations of Tewahedo Faith (Five Pillars of Mystery)',
      'መሠረተ ሃይማኖት — አምስቱ አዕማደ ምሥጢር (ከ12–18 ዓመት)',
      'Clear, scripture-grounded instruction on the Five Pillars of Mystery: Mystery of the Trinity, Incarnation, Baptism, Eucharist, and Resurrection.',
      'ስለ አምስቱ አዕማደ ምሥጢር (ምሥጢረ ሥላሴ፣ ሥጋዌ፣ ጥምቀት፣ ቁርባን እና ትንሣኤ ሙታን) ግልጽና በቅዱሳት መጻሕፍት የተደገፈ ትምህርት።',
      'Diakon Dawit Bekele',
      'par-bole-medhanialem',
      now,
    ],
    [
      'crs-mezmur',
      'MEZMUR',
      'BEGINNER',
      'ALL_AGES',
      5,
      99,
      'Introduction to St. Yared Zema & Sunday Hymns',
      'የቅዱስ ያሬድ ዜማ እና የሰንበት ት/ቤት መዝሙራት (ለሁሉም ዕድሜ)',
      'Learn the heritage of Saint Yared’s three modes (Ge’ez, Ezel, Araray), liturgical seasons, and congregational hymns.',
      'የቅዱስ ያሬድን ሦስቱን የዜማ ስልቶች (ግዕዝ፣ ዕዝል፣ አራራይ) እና የዓውደ ዓመት መዝሙራትን መሠረታዊ ዕውቀት ይማሩ።',
      'Merigeta Zelalem Birhanu',
      'par-trinity',
      now,
    ],
    [
      'crs-history',
      'CHURCH_HISTORY',
      'INTERMEDIATE',
      'YOUNG_ADULT',
      18,
      35,
      'History of the Ethiopian Orthodox Tewahedo Church (Ages 18–35)',
      'የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን ታሪክ (ከ18–35 ዓመት)',
      'Journey from the Ethiopian Eunuch & Aksumite Kingdom through the Nine Saints, King Lalibela, and modern parish revival.',
      'ከጃንደረባው ጥምቀትና ከአክሱም ዘመን እስከ ተሰዓቱ ቅዱሳን፣ ቅዱስ ላሊበላ እና የዘመናችን የቤተ ክርስቲያን አገልግሎት ታሪክ።',
      'Memhir Alemayehu Girma',
      'par-trinity',
      now,
    ],
    [
      'crs-geez',
      'GEEZ',
      'ADVANCED',
      'ADULT',
      18,
      99,
      'Foundational Ge’ez Reading & Liturgical Vocabulary (18+)',
      'መሠረታዊ የግዕዝ ንባብ እና የቅዳሴ ቃላት (18+ ዓመት)',
      'Master Fidel pronunciation rules, common liturgical responses (Egzio Meharene Kirstos), and foundational Ge’ez grammar.',
      'የግዕዝ ፊደላት አነባበብ፣ የተለመዱ የቅዳሴ ምልልሶች እና መሠረታዊ የግዕዝ ሰዋሰው ትምህርት።',
      'Liqe Hiruyan Abba Mekonnen',
      'par-gondar-selassie',
      now,
    ],
  ];
  for (const crs of courses) insertCourse.run(...crs);

  const insertLesson = db.prepare(`
    INSERT INTO lessons (id, course_id, order_index, title, title_am, duration_minutes, content, content_am, scripture_reference)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const lessons = [
    [
      'les-child-1', 'crs-children-mezmur', 1,
      'God Created the Heavens, Earth & Us',
      'እግዚአብሔር ሰማይን፣ ምድርን እና እኛን ፈጠረ',
      12,
      'In the beginning God created light, the sky, oceans, trees, animals, and humanity out of love. Children learn to thank God every morning with short prayers and joyful hymns.',
      'በመጀመሪያ እግዚአብሔር ብርሃንን፣ ሰማይን፣ ባሕርን፣ ዛፎችንና ሰውን በፍቅር ፈጠረ። ሕጻናት በየጠዋቱ በጸሎትና በመዝሙር እግዚአብሔርን ማመስገንን ይማራሉ።',
      'Genesis 1:1; Psalm 150',
    ],
    [
      'les-dogma-1', 'crs-dogma', 1,
      'Mystery of the Holy Trinity (Mistere Selassie)',
      'ምሥጢረ ሥላሴ — አንድነት እና ሦስትነት',
      20,
      'In Ethiopian Orthodox Tewahedo theology, God is One in essence (ባሕርይ), divinity, and will, yet Three in Persons (አካላት): Father, Son, and Holy Spirit. Using the classic teaching of the sun (disc, light, and heat), the Church Fathers illustrate how the Three Persons are distinct yet inseparable.',
      'በኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ትምህርት እግዚአብሔር በባሕርይ፣ በመለኮትና በፈቃድ አንድ ሲሆን በአካል፣ በስምና በግብር ሦስት ነው (አብ፣ ወልድ፣ መንፈስ ቅዱስ)። አባቶቻችን ይህን በፀሐይ (ክበብ፣ ብርሃን፣ ሙቀት) ምሳሌ ያስተምሩናል።',
      'Matthew 28:19; Genesis 1:26',
    ],
    [
      'les-dogma-2', 'crs-dogma', 2,
      'Mystery of the Incarnation (Mistere Sigawe)',
      'ምሥጢረ ሥጋዌ — የአምላክ ሰው መሆን',
      25,
      'Tewahedo means "being made one." The Eternal Son of God took full human flesh and rational soul from St. Mary without confusion, change, or separation, becoming One Nature of God the Word Incarnate to redeem humanity.',
      'ተዋሕዶ ማለት ሁለቱ ባሕርያት (መለኮትና ትስብእት) ያለ መቀላቀል፣ ያለ መለወጥና ያለ መለያየት አንድ አካል አንድ ባሕርይ መሆን ማለት ነው። ጌታችን ከቅድስት ድንግል ማርያም ነፍስንና ሥጋን ነሥቶ ሰው ሆነ።',
      'John 1:14; Galatians 4:4',
    ],
    [
      'les-dogma-3', 'crs-dogma', 3,
      'Baptism, Holy Eucharist & Resurrection',
      'ምሥጢረ ጥምቀት፣ ቁርባን እና ትንሣኤ ሙታን',
      25,
      'Through Baptism we are reborn of water and the Spirit into the Body of Christ. Through Holy Qurban we partake of His true Body and Blood for eternal life, awaiting the general resurrection at His Second Coming.',
      'በጥምቀት ከውኃና ከመንፈስ ቅዱስ ዳግመኛ እንወለዳለን፤ በቅዱስ ቁርባን የዘላለም ሕይወትን እንቀበላለን፤ በመጨረሻም ቀን ትንሣኤ ሙታንን እንጠባበቃለን።',
      'John 3:5; John 6:53-54; 1 Corinthians 15',
    ],
    [
      'les-mezmur-1', 'crs-mezmur', 1,
      'Saint Yared and the Birth of Sacred Zema',
      'ቅዱስ ያሬድ እና የኢትዮጵያ ቤተ ክርስቲያን ዜማ',
      18,
      'Born in Aksum in the 6th century, St. Yared composed the Deggua, Tsome Deggua, Mieraf, and Zimmare. He systematized sacred music using three primary modes: Ge’ez (steady), Ezel (solemn/fasting), and Araray (melancholic/joyful).',
      'በ6ኛው መቶ ክፍለ ዘመን በአክሱም የተነሣው ቅዱስ ያሬድ ድጓ፣ ጾመ ድጓ፣ ምዕራፍና ዝማሬን አዘጋጀ። የዜማውንም ስልት በግዕዝ፣ በዕዝል እና በአራራይ ከፍሎ አስተምሯል።',
      'Psalm 150:1-6; Ephesians 5:19',
    ],
    [
      'les-mezmur-2', 'crs-mezmur', 2,
      'Liturgical Seasons & Congregational Mezmur',
      'የዓውደ ዓመት ወቅቶች እና የሰንበት ት/ቤት መዝሙራት',
      22,
      'Every Sunday and feast in the EOTC calendar has appointed hymns reflecting the season — from Yohannes (New Year) and Meskel to Tsige (Flower Season), Ledet, and Tinsae.',
      'በቤተ ክርስቲያናችን ከቅዱስ ዮሐንስና መስቀል እስከ ዘመነ ጽጌ፣ ልደትና ትንሣኤ ድረስ እያንዳንዱ ወቅት የራሱ የሆነ መዝሙርና ምስጋና አለው።',
      'Psalm 96:1-3',
    ],
    [
      'les-history-1', 'crs-history', 1,
      'Early Christianity in Ethiopia & Frumentius (Abba Selama)',
      'ቀዳሚው ክርስትና በኢትዮጵያ እና አባ ሰላማ ከሣቴ ብርሃን',
      24,
      'From the baptism of the Ethiopian official by Philip the Deacon (Acts 8) to the 4th-century ordination of Abba Selama (St. Frumentius) by St. Athanasius of Alexandria, Ethiopia embraced Apostolic Christianity early.',
      'ከኢትዮጵያዊው ጃንደረባ ጥምቀት (የሐዋ 8) እስከ 4ኛው መቶ ክፍለ ዘመን የአባ ሰላማ ከሣቴ ብርሃን (ፍሬምናጦስ) ጵጵስና ድረስ ኢትዮጵያ ቀዳሚ ሐዋርያዊ እምነትን ተቀብላለች።',
      'Acts 8:26-39; Psalm 68:31',
    ],
    [
      'les-geez-1', 'crs-geez', 1,
      'Ge’ez Fidel & Daily Liturgical Responses',
      'የግዕዝ ፊደላት አነባበብ እና የቅዳሴ ምልልሶች',
      20,
      'Learn the seven orders (ራብዕ፣ ኃምስ፣ ሳድስ፣ ሳብዕ) and practice common responses such as "Amen Egzio Meharene Kirstos" and "Kirstos Tenestia Emutan".',
      'ሰባቱን የፊደል ቤቶች (ግዕዝ፣ ካዕብ፣ ሣልስ፣ ራብዕ፣ ኃምስ፣ ሳድስ፣ ሳብዕ) በመለየት እንደ "አሜን እግዚኦ መሐረነ ክርስቶስ" ያሉ የቅዳሴ ምልልሶችን እንለማመዳለን።',
      'Psalm 119:105',
    ],
  ];
  for (const l of lessons) insertLesson.run(...l);

  const insertQuiz = db.prepare(`
    INSERT INTO quiz_questions (id, course_id, question, question_am, options_json, options_am_json, correct_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const quizzes = [
    [
      'qz-dogma-1', 'crs-dogma',
      'How many Pillars of Mystery (Aemade Mistir) form the core catechesis of the EOTC?',
      'በኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን መሠረታዊ ትምህርት ስንት አዕማደ ምሥጢር አሉ?',
      JSON.stringify(['Three', 'Five', 'Seven', 'Twelve']),
      JSON.stringify(['ሦስት', 'አምስት', 'ሰባት', 'አሥራ ሁለት']),
      1,
    ],
    [
      'qz-dogma-2', 'crs-dogma',
      'What does the Ge’ez word "Tewahedo" (ተዋሕዶ) signify?',
      '“ተዋሕዶ” የሚለው የግዕዝ ቃል ምንን ያመለክታል?',
      JSON.stringify([
        'Separation of two natures',
        'Being made one without confusion, change, or separation',
        'Temporary dwelling',
        'Creation of angels',
      ]),
      JSON.stringify([
        'የሁለት ባሕርያት መለያየት',
        'ያለ መቀላቀል፣ ያለ መለወጥና ያለ መለያየት አንድ መሆን',
        'ጊዜያዊ ማደሪያ',
        'የመላእክት አፈጣጠር',
      ]),
      1,
    ],
    [
      'qz-dogma-3', 'crs-dogma',
      'Which analogy did the Church Fathers use to illustrate the Unity and Trinity of God?',
      'አባቶቻችን የእግዚአብሔርን አንድነትና ሦስትነት ለማስረዳት የተጠቀሙበት ምሳሌ የቱ ነው?',
      JSON.stringify(['A mountain', 'The sun (disc, light, and heat)', 'A river', 'An olive branch']),
      JSON.stringify(['ተራራ', 'ፀሐይ (ክበብ፣ ብርሃን፣ ሙቀት)', 'ወንዝ', 'የወይራ ቅርንጫፍ']),
      1,
    ],
    [
      'qz-mezmur-1', 'crs-mezmur',
      'Which three modes form the foundation of St. Yared’s sacred Zema?',
      'የቅዱስ ያሬድ ዜማ መሠረት የሆኑት ሦስቱ ስልቶች የትኞቹ ናቸው?',
      JSON.stringify(['Ge’ez, Ezel, Araray', 'Meskerem, Tikimt, Hidar', 'Deggua, Qene, Dawit']),
      JSON.stringify(['ግዕዝ፣ ዕዝል፣ አራራይ', 'መስከረም፣ ጥቅምት፣ ኅዳር', 'ድጓ፣ ቅኔ፣ ዳዊት']),
      0,
    ],
    [
      'qz-history-1', 'crs-history',
      'Who consecrated St. Frumentius (Abba Selama) as the first Bishop of Ethiopia?',
      'ቅዱስ ፍሬምናጦስን (አባ ሰላማ ከሣቴ ብርሃንን) የመጀመሪያው የኢትዮጵያ ጳጳስ አድርገው የሾሙት ማን ናቸው?',
      JSON.stringify(['St. Athanasius of Alexandria', 'St. John Chrysostom', 'St. Basil the Great']),
      JSON.stringify(['ቅዱስ አትናቴዎስ ዘእስክንድርያ', 'ቅዱስ ዮሐንስ አፈወርቅ', 'ቅዱስ ባስልዮስ ዘቂሣርያ']),
      0,
    ],
    [
      'qz-geez-1', 'crs-geez',
      'How many vowel orders does each Ge’ez consonant family have?',
      'እያንዳንዱ የግዕዝ ፊደል ቤት ስንት ድምፆች (orders) አሉት?',
      JSON.stringify(['Five', 'Six', 'Seven', 'Eight']),
      JSON.stringify(['አምስት', 'ስድስት', 'ሰባት', 'ስምንት']),
      2,
    ],
  ];
  for (const q of quizzes) insertQuiz.run(...q);

  // Sample enrollment for Selamawit
  db.prepare(`
    INSERT INTO enrollments (id, course_id, user_id, progress_percent, completed_lesson_ids_json, quiz_score, certificate_code, enrolled_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run('enr-1', 'crs-dogma', 'usr-member', 33, JSON.stringify(['les-dogma-1']), null, null, '2026-11-10T09:00:00.000Z');

  // Sample attendance records
  const insertAttendance = db.prepare(`
    INSERT INTO attendance_records (id, course_id, parish_id, student_user_id, session_date, ethiopian_date, status, recorded_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAttendance.run('att-1', 'crs-dogma', 'par-trinity', 'usr-member', '2026-11-29', 'ኅዳር 20፣ 2019 ዓ.ም.', 'PRESENT', 'Diakon Dawit Bekele');
  insertAttendance.run('att-2', 'crs-dogma', 'par-bole-medhanialem', 'usr-student2', '2026-11-29', 'ኅዳር 20፣ 2019 ዓ.ም.', 'PRESENT', 'Diakon Dawit Bekele');

  // 7. News & Announcements
  const insertAnnouncement = db.prepare(`
    INSERT INTO announcements (id, title, title_am, summary, summary_am, category, ethiopian_date, image_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAnnouncement.run(
    'ann-1',
    'Digital Tithe & Offering Launched at Holy Trinity Cathedral',
    'የቅድስት ሥላሴ ካቴድራል ዲጂታል አሥራትና መባዕ አገልግሎት ተጀመረ',
    'Members can now submit monthly Asrat and offerings via Telebirr, CBE Birr, and Chapa with instant verifiable receipts.',
    'ምእመናን ወርሃዊ አሥራታቸውንና መባዓቸውን በቴሌብር፣ በሲቢኢ ብርና በቻፓ ከተረጋገጠ ዲጂታል ደረሰኝ ጋር መክፈል ችለዋል።',
    'TITHE',
    'መስከረም 10፣ 2019 ዓ.ም.',
    '/images/cathedral-hero.jpg',
    '2026-09-20T08:00:00.000Z',
  );
  insertAnnouncement.run(
    'ann-2',
    'Abinet Schools & Elders Charity Drive Expands Across 4 Dioceses',
    'የበጎ አድራጎት ድጋፍ በአራት አህጉረ ስብከት ለተማሪዎችና አረጋውያን ተጀመረ',
    'Over 800,000 ETB has already been transparently disbursed with full parish audit records.',
    'ከ800,000 ብር በላይ በግልጽ የኦዲት መዝገብ ለአብነት ተማሪዎችና ለአረጋውያን ካህናት ደርሷል።',
    'CHARITY',
    'ጥቅምት 5፣ 2019 ዓ.ም.',
    '/images/charity-aid.jpg',
    '2026-10-15T08:00:00.000Z',
  );
  insertAnnouncement.run(
    'ann-3',
    'Sunday School 2019 E.C. Digital Registration & Courses Open',
    'የ2019 ዓ.ም. የሰንበት ትምህርት ቤት የተማሪዎች ምዝገባ እና ኦንላይን ትምህርት ተጀመረ',
    'Enroll in Foundations of Faith, St. Yared Zema, Church History, and Ge’ez basics with interactive quizzes.',
    'መሠረተ ሃይማኖት፣ የቅዱስ ያሬድ ዜማ፣ የቤተ ክርስቲያን ታሪክና የግዕዝ ትምህርቶች በኦንላይን ተከፍተዋል።',
    'SUNDAY_SCHOOL',
    'ኅዳር 28፣ 2019 ዓ.ም.',
    '/images/sunday-school.jpg',
    '2026-12-07T08:00:00.000Z',
  );
}
