export const CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'shirts', label: 'เสื้อ' },
  { id: 'dresses', label: 'เดรส' },
  { id: 'pants', label: 'กางเกง' },
  { id: 'shoes', label: 'รองเท้า' },
  { id: 'bags', label: 'กระเป๋า' },
  { id: 'accessories', label: 'เครื่องประดับ' },
  { id: 'home_decor', label: 'ของแต่งบ้าน' },
  { id: 'gadgets', label: 'ไอที & แกดเจ็ต' },
  { id: 'lifestyle', label: 'เครื่องเขียน & ไลฟ์สไตล์' },
  { id: 'beauty', label: 'สกินแคร์ & น้ำหอม' },
];

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const SHIRT_SIZE_CHART = {
  unit: 'นิ้ว',
  note: 'วัดจากสินค้าจริง อาจคลาดเคลื่อน ±0.5 นิ้ว',
  columns: ['ไซส์', 'รอบอก', 'ไหล่', 'ความยาว'],
  rows: [
    ['S', '38"', '16.5"', '26"'],
    ['M', '40"', '17.5"', '27"'],
    ['L', '42"', '18.5"', '28"'],
    ['XL', '44"', '19.5"', '29"'],
  ],
};

const BLAZER_SIZE_CHART = {
  unit: 'นิ้ว',
  note: 'ทรงครอปไหล่มีโครงสร้าง แนะนำเลือกไซส์ปกติ',
  columns: ['ไซส์', 'รอบอก', 'ไหล่', 'ความยาว'],
  rows: [
    ['S', '36"', '15.5"', '20"'],
    ['M', '38"', '16.0"', '21"'],
    ['L', '40"', '16.5"', '22"'],
    ['XL', '42"', '17.5"', '23"'],
  ],
};

const DRESS_SIZE_CHART = {
  unit: 'นิ้ว',
  note: 'ทรงพอดีตัวช่วงอกและเอว ชายกระโปรงพริ้ว',
  columns: ['ไซส์', 'รอบอก', 'รอบเอว', 'สะโพก', 'ความยาว'],
  rows: [
    ['S', '33"', '26"', '36"', '42"'],
    ['M', '35"', '28"', '38"', '43"'],
    ['L', '37"', '30"', '40"', '44"'],
    ['XL', '39"', '32"', '42"', '45"'],
  ],
};

const PANTS_SIZE_CHART = {
  unit: 'นิ้ว',
  note: 'วัดรอบเอวระดับเหนือสะดือเล็กน้อย',
  columns: ['ไซส์', 'รอบเอว', 'สะโพก', 'ความยาว'],
  rows: [
    ['S', '28"', '37"', '39"'],
    ['M', '30"', '39"', '40"'],
    ['L', '32"', '41"', '40.5"'],
    ['XL', '34"', '43"', '41"'],
  ],
};

const SHOE_SIZE_CHART = {
  unit: 'ซม.',
  note: 'วัดความยาวเท้าจากส้นเท้าถึงปลายนิ้วที่ยาวที่สุด',
  columns: ['ไซส์ (EU)', 'US', 'ความยาวพื้นรองเท้า'],
  rows: [
    ['39', '6.5', '24.5 ซม.'],
    ['40', '7.0', '25.0 ซม.'],
    ['41', '8.0', '26.0 ซม.'],
    ['42', '8.5', '26.5 ซม.'],
    ['43', '9.5', '27.5 ซม.'],
  ],
};

const BAG_SIZE_CHART = {
  unit: 'ซม.',
  note: 'วัดจากขนาดภายนอกกระเป๋า',
  columns: ['ขนาด', 'กว้าง', 'สูง', 'ลึก'],
  rows: [['One Size', '34 ซม.', '26 ซม.', '12 ซม.']],
};

export const PRODUCTS = [
  {
    id: 'sf-01',
    name: 'เสื้อเชิ้ตลินินคอเปิด',
    category: 'shirts',
    price: 1290,
    description:
      'ผ้าลินินน้ำหนักเบา ทรงหลวมเล็กน้อย ระบายอากาศได้ดี ใส่ได้ตั้งแต่เช้าจนเย็นโดยไม่ยับง่าย',
    image: img('photo-1596755094514-f87e34085b2c'),
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'ขาวไอวอรี', hex: '#F4F1EA', image: img('photo-1596755094514-f87e34085b2c') },
      { name: 'น้ำเงินกรมท่า', hex: '#0F2942', image: img('photo-1602810318383-e386cc2a3ccf') },
      { name: 'เบจแซนด์', hex: '#C8B9A6', image: img('photo-1598033129183-c4f50c736f10') },
    ],
    sizeChart: SHIRT_SIZE_CHART,
    matches: ['sf-04', 'sf-07'],
  },
  {
    id: 'sf-02',
    name: 'เสื้อยืดคอกลมซูพิมา',
    category: 'shirts',
    price: 690,
    description:
      'คอตตอนซุปิมาเกรดพรีเมียม ทรงตรง คอไม่ย้วยหลังซัก ใช้เป็นเสื้อตัวหลักของลุคมินิมอลได้ทุกวัน',
    image: img('photo-1521572163474-6864f9cf17ab'),
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'ดำชาร์โคล', hex: '#1C222B', image: img('photo-1521572163474-6864f9cf17ab') },
      { name: 'ขาวมินิมอล', hex: '#F7F9FC', image: img('photo-1581655353564-df123a1eb820') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1576566588028-4147f3842f27') },
    ],
    sizeChart: SHIRT_SIZE_CHART,
    matches: ['sf-05', 'sf-11'],
  },
  {
    id: 'sf-03',
    name: 'เบลเซอร์ครอปไหล่โครงสร้าง',
    category: 'shirts',
    price: 2490,
    description:
      'ทรงครอปไหล่มีโครงสร้าง สีเทาอ่อนตัดกับกางเกงโทนกลาง ใส่ทับเสื้อยืดแล้วดูเป็นชุดทันที',
    image: img('photo-1594938298603-c8148c4dae35'),
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'เทาซิลเวอร์', hex: '#8F9AA6', image: img('photo-1594938298603-c8148c4dae35') },
      { name: 'น้ำเงินกรมท่า', hex: '#0F2942', image: img('photo-1507679799987-c73779587ccf') },
      { name: 'โรสวูด', hex: '#D95360', image: img('photo-1591047139829-d91aecb6caea') },
    ],
    sizeChart: BLAZER_SIZE_CHART,
    matches: ['sf-04', 'sf-10'],
  },
  {
    id: 'sf-04',
    name: 'กางเกงสแล็คผ้าวูลทรงตรง',
    category: 'pants',
    price: 1590,
    description:
      'ผ้าวูลบางยืดเล็กน้อย พับขาได้เรียบ เข้ากับทั้งเชิ้ตและเบลเซอร์โดยไม่ต้องรัดรูป',
    image: img('photo-1473966968600-fa801b869a1a'),
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'เทาเข้ม', hex: '#3B4652', image: img('photo-1473966968600-fa801b869a1a') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1624378439575-d8705ad7ae80') },
      { name: 'ครีมเอครุ', hex: '#EAE3D5', image: img('photo-1594633312681-425c7b97ccd1') },
    ],
    sizeChart: PANTS_SIZE_CHART,
    matches: ['sf-01', 'sf-08'],
  },
  {
    id: 'sf-05',
    name: 'ยีนส์เดนิมขาตรงสีเข้ม',
    category: 'pants',
    price: 1790,
    description:
      'เดนิมน้ำหนักกลาง สีย้อมเข้มไม่เฟดเร็ว ขาตรงคลุมรองเท้าสนีกเกอร์ได้พอดี',
    image: img('photo-1542272604-787c3835535d'),
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'อินดิโก้เข้ม', hex: '#1B365D', image: img('photo-1542272604-787c3835535d') },
      { name: 'ฟ้าวินเทจ', hex: '#5D84A6', image: img('photo-1541099649105-f69ad21f3246') },
      { name: 'ดำฟอก', hex: '#2B2F36', image: img('photo-1582552938357-32b906df40cb') },
    ],
    sizeChart: PANTS_SIZE_CHART,
    matches: ['sf-02', 'sf-07'],
  },
  {
    id: 'sf-06',
    name: 'กางเกงขากว้างพลีทครีม',
    category: 'pants',
    price: 1490,
    description:
      'เอวสูง ขากว้างพริ้ว ผ้าทิ้งตัวนุ่ม ใส่กับเสื้อครอปหรือเสื้อเชิ้ตแล้วได้ลุคเรียบหรู',
    image: img('photo-1594633312681-425c7b97ccd1'),
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'ครีมวอร์ม', hex: '#EFE8DA', image: img('photo-1594633312681-425c7b97ccd1') },
      { name: 'น้ำตาลโอ๊ต', hex: '#B8A590', image: img('photo-1509631179647-0177331693ae') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1473966968600-fa801b869a1a') },
    ],
    sizeChart: PANTS_SIZE_CHART,
    matches: ['sf-03', 'sf-09'],
  },
  {
    id: 'sf-07',
    name: 'สนีกเกอร์หนังมินิมอลขาว',
    category: 'shoes',
    price: 2890,
    description:
      'หนังเรียบไร้โลโก้ใหญ่ พื้นยางบาง ใส่กับยีนส์และสแล็คได้ทั้งคู่โดยไม่ทำลุคดูหนัก',
    image: img('photo-1549298916-b41d501d3772'),
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    sizes: ['39', '40', '41', '42', '43'],
    colors: [
      { name: 'ขาวคลีน', hex: '#F8FAFC', image: img('photo-1549298916-b41d501d3772') },
      { name: 'เทาอ่อน', hex: '#CBD5E1', image: img('photo-1460353581641-37baddab0fa2') },
      { name: 'แดงอ่อน', hex: '#D95360', image: img('photo-1542291026-7eec264c27ff') },
    ],
    sizeChart: SHOE_SIZE_CHART,
    matches: ['sf-05', 'sf-12'],
  },
  {
    id: 'sf-08',
    name: 'โลฟเฟอร์หนังแท้สีดำ',
    category: 'shoes',
    price: 3290,
    description:
      'หนังนุ่ม ไม่มีเชือก ทรงเตี้ย ใช้คู่กางเกงสแล็คในวันที่อยากดูเป็นทางการแบบไม่เกร็ง',
    image: img('photo-1533867617858-e7b97e060509'),
    sizes: ['39', '40', '41', '42', '43'],
    colors: [
      { name: 'ดำเงา', hex: '#14181F', image: img('photo-1533867617858-e7b97e060509') },
      { name: 'น้ำตาลเอสเพรสโซ', hex: '#5C3A21', image: img('photo-1614252369475-531eba835eb1') },
    ],
    sizeChart: SHOE_SIZE_CHART,
    matches: ['sf-04', 'sf-10'],
  },
  {
    id: 'sf-09',
    name: 'ผ้าใบอัปเปอร์ผ้าเทาหมอก',
    category: 'shoes',
    price: 2190,
    description:
      'อัปเปอร์ผ้าบาง โทนเทาอ่อน น้ำหนักเบา เดินทั้งวันสบายและกลืนกับกางเกงสีครีม',
    image: img('photo-1460353581641-37baddab0fa2'),
    sizes: ['39', '40', '41', '42', '43'],
    colors: [
      { name: 'เทาหมอก', hex: '#94A3B8', image: img('photo-1460353581641-37baddab0fa2') },
      { name: 'ขาวครีม', hex: '#F1EFEA', image: img('photo-1525966222134-fcfa99b8ae77') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1595950653106-6c9ebd614d3a') },
    ],
    sizeChart: SHOE_SIZE_CHART,
    matches: ['sf-06', 'sf-11'],
  },
  {
    id: 'sf-10',
    name: 'นาฬิกาหน้าปัดเงินสายหนัง',
    category: 'accessories',
    price: 4590,
    description:
      'หน้าปัดบาง สายหนังสีดำ เข็มเรียบไม่มีตัวเลข ใส่กับเบลเซอร์แล้วเป็นจุดเดียวที่สะดุดตา',
    image: img('photo-1523275335684-37898b6baf30'),
    sizes: ['Free Size'],
    colors: [
      { name: 'เงิน / สายดำ', hex: '#CBD5E1', image: img('photo-1523275335684-37898b6baf30') },
      { name: 'โรสโกลด์', hex: '#D99B8C', image: img('photo-1524805444758-089113d48a6d') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1522312346375-d1a52e2b99b3') },
    ],
    sizeChart: {
      unit: 'มม. / ซม.',
      note: 'สายหนังปรับระดับได้ รองรับข้อมือ 14 - 20 ซม.',
      columns: ['ไซส์', 'ขนาดหน้าปัด', 'ความกว้างสาย', 'รอบข้อมือ'],
      rows: [['Free Size', '38 มม.', '18 มม.', '14 - 20 ซม.']],
    },
    matches: ['sf-03', 'sf-08'],
  },
  {
    id: 'sf-11',
    name: 'แว่นกันแดดกรอบอะซิเตท',
    category: 'accessories',
    price: 1890,
    description:
      'กรอบอะซิเตทบางสีดำ เลนส์เทาเข้ม ไม่บดบังรูปหน้า เข้ากับเสื้อยืดและผ้าใบโทนกลาง',
    image: img('photo-1511499767150-a48a237f0083'),
    sizes: ['Free Size'],
    colors: [
      { name: 'ดำเลนส์เทา', hex: '#1E293B', image: img('photo-1511499767150-a48a237f0083') },
      { name: 'กระน้ำตาล', hex: '#7C5836', image: img('photo-1572635196237-14b3f281503f') },
    ],
    sizeChart: {
      unit: 'มม.',
      note: 'ทรงมาตรฐาน ใส่ได้ทุกรูปหน้า ป้องกัน UV400',
      columns: ['ไซส์', 'ความกว้างเลนส์', 'สะพานจมูก', 'ความยาวขา'],
      rows: [['Free Size', '52 มม.', '18 มม.', '145 มม.']],
    },
    matches: ['sf-02', 'sf-09'],
  },
  {
    id: 'sf-12',
    name: 'สร้อยเงินแท้ 925 เส้นเล็ก',
    category: 'accessories',
    price: 990,
    description:
      'สร้อยเงินเส้นเดียวความยาวพอดีคอเสื้อเชิ้ต แสงไม่จ้า ใช้ซ้อนกับลุคเรียบได้โดยไม่รก',
    image: img('photo-1611591437281-460bfbe1220a'),
    sizes: ['45 ซม.', '50 ซม.'],
    colors: [
      { name: 'เงินสเตอร์ลิง', hex: '#D1D5DB', image: img('photo-1611591437281-460bfbe1220a') },
      { name: 'ทองแชมเปญ', hex: '#D4AF37', image: img('photo-1599643478518-a784e5dc4c8f') },
    ],
    sizeChart: {
      unit: 'ซม.',
      note: 'เงินแท้ 925 ชุบโรเดียม ลดอาการแพ้และหมอง',
      columns: ['ไซส์', 'ความยาวสร้อย', 'ความหนาโซ่'],
      rows: [
        ['45 ซม.', '45 ซม. (ระดับไหปลาร้า)', '1.5 มม.'],
        ['50 ซม.', '50 ซม. (ระดับอกบน)', '1.5 มม.'],
      ],
    },
    matches: ['sf-01', 'sf-07'],
  },
  {
    id: 'sf-13',
    name: 'เดรสซาตินคอถ่วงสีแชมเปญ',
    category: 'dresses',
    price: 2690,
    description:
      'ผ้าซาตินเนื้อเนียนเงาละมุน คอถ่วงช่วยขับช่วงไหล่และลำคอ เหมาะสำหรับดินเนอร์และงานสำคัญ',
    image: img('photo-1595777457583-95e059d581b8'),
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'แชมเปญโกลด์', hex: '#E6D3B3', image: img('photo-1595777457583-95e059d581b8') },
      { name: 'แดงเบอกันดี', hex: '#8B2635', image: img('photo-1572804013309-59a88b7e92f1') },
      { name: 'ดำมิดไนท์', hex: '#14181F', image: img('photo-1539008835657-9e8e9680c956') },
    ],
    sizeChart: DRESS_SIZE_CHART,
    matches: ['sf-15', 'sf-12'],
  },
  {
    id: 'sf-14',
    name: 'เดรสเชิ้ตลินินผูกเอว',
    category: 'dresses',
    price: 2190,
    description:
      'เดรสทรงเชิ้ตกระดุมหน้า มาพร้อมสายผูกเอวปรับสัดส่วน ใส่ทำงานหรือวันพักผ่อนก็ดูดี',
    image: img('photo-1515372039744-b8f02a3ae446'),
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'ขาวลินิน', hex: '#F5F2EB', image: img('photo-1515372039744-b8f02a3ae446') },
      { name: 'ฟ้าสกาย', hex: '#7FA6C9', image: img('photo-1496747611176-843222e1e57c') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1566174053879-31528523f8ae') },
    ],
    sizeChart: DRESS_SIZE_CHART,
    matches: ['sf-16', 'sf-11'],
  },
  {
    id: 'sf-15',
    name: 'กระเป๋าโท้ทหนังนิ่มขนาดกลาง',
    category: 'bags',
    price: 3490,
    description:
      'หนังวัวแท้สัมผัสนุ่ม จุแล็ปท็อป 14 นิ้วและของใช้ประจำวันได้ครบ พร้อมช่องซิปด้านใน',
    image: img('photo-1584917865442-de89df76afd3'),
    sizes: ['One Size'],
    colors: [
      { name: 'น้ำตาลคอนญัก', hex: '#9A5B32', image: img('photo-1584917865442-de89df76afd3') },
      { name: 'ดำคลาสสิก', hex: '#1B1F24', image: img('photo-1548036328-c9fa89d128fa') },
      { name: 'เบจครีม', hex: '#D8CFC2', image: img('photo-1591561954557-26941169b49e') },
    ],
    sizeChart: BAG_SIZE_CHART,
    matches: ['sf-03', 'sf-13'],
  },
  {
    id: 'sf-16',
    name: 'กระเป๋าสะพายครอสบอดี้มินิมอล',
    category: 'bags',
    price: 2590,
    description:
      'ทรงกล่องกะทัดรัด อะไหล่โลหะสีเงินด้าน สายปรับระดับได้ คล่องตัวทุกการเดินทาง',
    image: img('photo-1548036328-c9fa89d128fa'),
    sizes: ['One Size'],
    colors: [
      { name: 'ดำแมตต์', hex: '#181C22', image: img('photo-1548036328-c9fa89d128fa') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1566150905458-1bf1fc113f0d') },
      { name: 'แดงโรส', hex: '#D95360', image: img('photo-1590874103328-eac38a683ce7') },
    ],
    sizeChart: {
      unit: 'ซม.',
      note: 'สายสะพายปรับความยาวได้ 95 - 120 ซม.',
      columns: ['ขนาด', 'กว้าง', 'สูง', 'ลึก'],
      rows: [['One Size', '22 ซม.', '15 ซม.', '7 ซม.']],
    },
    matches: ['sf-14', 'sf-07'],
  },
  {
    id: 'sf-17',
    name: 'เสื้อคาร์ดิแกนไหมพรมแคชเมียร์',
    category: 'shirts',
    price: 1990,
    description:
      'ไหมพรมเนื้อละเอียดสัมผัสนุ่มไม่ระคายผิว กระดุมมุกเรียบหรู เหมาะกับห้องแอร์และอากาศเย็น',
    image: img('photo-1434389677669-e08b4cac3105'),
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'ครีมโอ๊ตมีล', hex: '#EAE2D6', image: img('photo-1434389677669-e08b4cac3105') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1576566588028-4147f3842f27') },
      { name: 'แดงอ่อน', hex: '#D95360', image: img('photo-1556905055-8f358a7a47b2') },
    ],
    sizeChart: SHIRT_SIZE_CHART,
    matches: ['sf-06', 'sf-15'],
  },
  {
    id: 'sf-18',
    name: 'น้ำหอม Eau de Parfum กลิ่น White Cedar',
    category: 'beauty',
    price: 2890,
    description:
      'กลิ่นหอมสะอาดแนว Woody Floral ผสมซีดาร์วูด มะกรูด และไวท์มัสก์ ติดทนนาน 8-10 ชั่วโมง',
    image: img('photo-1541643600914-78b084683601'),
    sizes: ['50 ml', '100 ml'],
    colors: [
      { name: 'ขวดใส / ฝาเงิน', hex: '#E2E8F0', image: img('photo-1541643600914-78b084683601') },
      { name: 'ขวดอำพัน', hex: '#C68B59', image: img('photo-1594035910387-fea47794261f') },
    ],
    sizeChart: {
      unit: 'มล.',
      note: 'หัวสเปรย์ละอองละเอียด ผลิตจากหัวน้ำหอมฝรั่งเศส',
      columns: ['ขนาด', 'ปริมาณสุทธิ', 'การใช้งานโดยประมาณ'],
      rows: [
        ['50 ml', '50 มล.', '3 - 4 เดือน'],
        ['100 ml', '100 มล.', '6 - 8 เดือน'],
      ],
    },
    matches: ['sf-10', 'sf-13'],
  },
  {
    id: 'sf-19',
    name: 'หมวกแก๊ปผ้าทวิลล์ปักโลโก้เรียบ',
    category: 'accessories',
    price: 890,
    description:
      'ผ้าคอตตอนทวิลล์อยู่ทรงสวย สายปรับด้านหลังเป็นบัคเคิลโลหะ กันแดดและคอมพลีตลุคแคชชวล',
    image: img('photo-1588850561407-ed78c282e89b'),
    sizes: ['Free Size'],
    colors: [
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1588850561407-ed78c282e89b') },
      { name: 'เบจสโตน', hex: '#CBBBA6', image: img('photo-1521369909029-2afed882baee') },
      { name: 'ดำชาร์โคล', hex: '#1E242B', image: img('photo-1575428652377-a2d80e2277fc') },
    ],
    sizeChart: {
      unit: 'ซม.',
      note: 'ปรับขนาดรอบศีรษะได้ตั้งแต่ 54 - 60 ซม.',
      columns: ['ไซส์', 'รอบศีรษะ', 'ความยาวปีกหมวก'],
      rows: [['Free Size', '54 - 60 ซม.', '7.5 ซม.']],
    },
    matches: ['sf-02', 'sf-09'],
  },
  {
    id: 'sf-20',
    name: 'รองเท้าบูทเชลซีหนังกลับ',
    category: 'shoes',
    price: 3890,
    description:
      'หนังกลับพรีเมียมกันละอองน้ำ ยางยืดด้านข้างสวมใส่ง่าย เสริมส้น 3 ซม. ให้ช่วงขาดูเพรียว',
    image: img('photo-1638247025967-b4e38f787b76'),
    sizes: ['39', '40', '41', '42', '43'],
    colors: [
      { name: 'น้ำตาลสเวด', hex: '#7A5438', image: img('photo-1638247025967-b4e38f787b76') },
      { name: 'ดำสเวด', hex: '#1C1F24', image: img('photo-1608256246200-53e635b5b65f') },
    ],
    sizeChart: SHOE_SIZE_CHART,
    matches: ['sf-05', 'sf-03'],
  },
  {
    id: 'sf-21',
    name: 'โคมไฟตั้งโต๊ะมินิมอลไร้สาย',
    category: 'home_decor',
    price: 1890,
    description:
      'ตัวเรือนอะลูมิเนียมอโนไดซ์ ปรับแสงได้ 3 ระดับ (Warm/Neutral/Daylight) ชาร์จผ่าน USB-C ใช้งานได้นาน 18 ชม.',
    image: img('photo-1507473885765-e6ed057f782c'),
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    sizes: ['Standard'],
    colors: [
      { name: 'ขาวแมตต์', hex: '#F4F4F0', image: img('photo-1507473885765-e6ed057f782c') },
      { name: 'ดำกราไฟต์', hex: '#23272D', image: img('photo-1513506003901-1e6a229e2d15') },
      { name: 'ทองแชมเปญ', hex: '#C8A97E', image: img('photo-1540932239986-30128078f3c5') },
    ],
    sizeChart: {
      unit: 'ซม. / W',
      note: 'รับประกันสินค้า 1 ปี พร้อมสายชาร์จ USB-C ในกล่อง',
      columns: ['รุ่น', 'ความสูง', 'เส้นผ่านศูนย์กลาง', 'กำลังไฟ'],
      rows: [['Standard', '28 ซม.', '12 ซม.', '5W LED (2,600mAh)']],
    },
    matches: ['sf-22', 'sf-29'],
  },
  {
    id: 'sf-22',
    name: 'เทียนหอมอโรมา Soy Wax กลิ่น Sandalwood',
    category: 'home_decor',
    price: 790,
    description:
      'ไขถั่วเหลืองธรรมชาติ 100% ไส้เทียนฝ้ายไร้ควันดำ ผสานกลิ่นไม้จันทน์ วนิลา และเบอร์กาม็อต',
    image: img('photo-1603006905003-be475563bc59'),
    sizes: ['200 g', '350 g'],
    colors: [
      { name: 'แก้วใสขุ่น', hex: '#ECE9E2', image: img('photo-1603006905003-be475563bc59') },
      { name: 'แก้วสีอำพัน', hex: '#9A6338', image: img('photo-1602874801007-bd458bb1b8b6') },
    ],
    sizeChart: {
      unit: 'กรัม / ชม.',
      note: 'ควรจุดครั้งละ 1-2 ชั่วโมงเพื่อการเผาไหม้ที่สม่ำเสมอ',
      columns: ['ขนาด', 'น้ำหนักเทียน', 'ระยะเวลาจุด'],
      rows: [
        ['200 g', '200 กรัม', '35 - 40 ชม.'],
        ['350 g', '350 กรัม', '60 - 70 ชม.'],
      ],
    },
    matches: ['sf-21', 'sf-18'],
  },
  {
    id: 'sf-23',
    name: 'แก้วเก็บความเย็นสแตนเลส 304',
    category: 'lifestyle',
    price: 650,
    description:
      'ผนังสุญญากาศ 2 ชั้น เก็บความเย็นได้นาน 24 ชม. เคลือบผิว Powder Coat จับถนัดไม่เป็นไอน้ำ',
    image: img('photo-1602143407151-7111542de6e8'),
    sizes: ['500 ml', '750 ml'],
    colors: [
      { name: 'น้ำเงินกรมท่า', hex: '#0F2942', image: img('photo-1602143407151-7111542de6e8') },
      { name: 'ขาวครีม', hex: '#F1EFEA', image: img('photo-1589365278144-c9e705f843ba') },
      { name: 'โรสพิงก์', hex: '#D95360', image: img('photo-1570831739435-6601aa3fa4fb') },
    ],
    sizeChart: {
      unit: 'มล. / ซม.',
      note: 'ปลอดสาร BPA ใส่ช่องวางแก้วในรถยนต์ได้',
      columns: ['ความจุ', 'สูง', 'เส้นผ่านศูนย์กลาง', 'น้ำหนัก'],
      rows: [
        ['500 ml', '22 ซม.', '7.2 ซม.', '290 กรัม'],
        ['750 ml', '26 ซม.', '7.8 ซม.', '360 กรัม'],
      ],
    },
    matches: ['sf-25', 'sf-26'],
  },
  {
    id: 'sf-24',
    name: 'หูฟังไร้สาย ANC Studio Minimal',
    category: 'gadgets',
    price: 4290,
    description:
      'ระบบตัดเสียงรบกวน Active Noise Cancelling สูงสุด 42dB ฟองน้ำเมมโมรีโฟมนุ่ม แบตเตอรี่ 45 ชม.',
    image: img('photo-1505740420928-5e560c06d30e'),
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    sizes: ['One Size'],
    colors: [
      { name: 'ดำแมตต์', hex: '#1B1F24', image: img('photo-1505740420928-5e560c06d30e') },
      { name: 'เงินไทเทเนียม', hex: '#CBD5E1', image: img('photo-1546435770-a3e426bf472b') },
      { name: 'เบจแชมเปญ', hex: '#D6C8B8', image: img('photo-1583394838336-acd977736f90') },
    ],
    sizeChart: {
      unit: 'สเปก',
      note: 'รองรับ Bluetooth 5.3 เชื่อมต่อพร้อมกันได้ 2 อุปกรณ์',
      columns: ['รุ่น', 'ไดรเวอร์', 'แบตเตอรี่', 'น้ำหนัก'],
      rows: [['One Size', '40 มม.', '45 ชม. (ANC Off)', '245 กรัม']],
    },
    matches: ['sf-26', 'sf-30'],
  },
  {
    id: 'sf-25',
    name: 'สมุดโน้ตปกหนังแท้พร้อมสายรัด',
    category: 'lifestyle',
    price: 590,
    description:
      'กระดาษถนอมสายตา 100 แกรม 192 หน้า เปิดกางได้ 180 องศา หมึกไม่ซึมทะลุ เหมาะสำหรับจดงานและแพลนเนอร์',
    image: img('photo-1544816155-12df9643f363'),
    sizes: ['A5', 'B5'],
    colors: [
      { name: 'น้ำตาลแทน', hex: '#8B5A2B', image: img('photo-1544816155-12df9643f363') },
      { name: 'ดำออบซิเดียน', hex: '#1E242B', image: img('photo-1517842645767-c639042777db') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1531346878377-a5be20888e57') },
    ],
    sizeChart: {
      unit: 'ซม.',
      note: 'มีริบบิ้นคั่นหน้า 2 เส้น และซองเก็บนามบัตรด้านหลัง',
      columns: ['ขนาด', 'กว้าง', 'ยาว', 'จำนวนหน้า'],
      rows: [
        ['A5', '14.8 ซม.', '21.0 ซม.', '192 หน้า'],
        ['B5', '17.6 ซม.', '25.0 ซม.', '192 หน้า'],
      ],
    },
    matches: ['sf-23', 'sf-27'],
  },
  {
    id: 'sf-26',
    name: 'พาวเวอร์แบงก์บางเฉียบ 10,000 mAh',
    category: 'gadgets',
    price: 1290,
    description:
      'รองรับชาร์จเร็ว PD 20W และ MagSafe ผิวอลูมิเนียมด้านระบายความร้อนได้ดี ผ่านมาตรฐานนำขึ้นเครื่องบินได้',
    image: img('photo-1609091839311-d5365f9ff1c5'),
    sizes: ['10,000 mAh'],
    colors: [
      { name: 'เทาสเปซเกรย์', hex: '#4B5563', image: img('photo-1609091839311-d5365f9ff1c5') },
      { name: 'ขาวเซรามิก', hex: '#F3F4F6', image: img('photo-1583863788434-e58a36330cf0') },
    ],
    sizeChart: {
      unit: 'มม. / W',
      note: 'พอร์ต USB-C Bi-Directional 20W + Wireless 15W',
      columns: ['ความจุ', 'ขนาด', 'ความหนา', 'น้ำหนัก'],
      rows: [['10,000 mAh', '104 × 68 มม.', '13.5 มม.', '185 กรัม']],
    },
    matches: ['sf-24', 'sf-30'],
  },
  {
    id: 'sf-27',
    name: 'กระเป๋าสตางค์หนังแท้ทรง Slim',
    category: 'accessories',
    price: 1490,
    description:
      'หนังฟูลเกรนตัดเย็บประณีต ใส่บัตรได้ 6-8 ใบพร้อมช่องธนบัตร ป้องกันการสแกนบัตร RFID',
    image: img('photo-1627123424574-724758594e93'),
    sizes: ['One Size'],
    colors: [
      { name: 'ดำคลาสสิก', hex: '#14181F', image: img('photo-1627123424574-724758594e93') },
      { name: 'น้ำตาลเอสเพรสโซ', hex: '#5A3A22', image: img('photo-1553062407-98eeb64c6a62') },
    ],
    sizeChart: {
      unit: 'ซม.',
      note: 'มาพร้อมกล่องของขวัญและถุงผ้ากันฝุ่น',
      columns: ['ขนาด', 'กว้าง', 'สูง', 'ความหนา'],
      rows: [['One Size', '11.0 ซม.', '8.5 ซม.', '1.0 ซม.']],
    },
    matches: ['sf-10', 'sf-25'],
  },
  {
    id: 'sf-28',
    name: 'เซรั่มบำรุงผิวหน้า Hydra Glow Peptide',
    category: 'beauty',
    price: 1590,
    description:
      'เซรั่มเข้มข้นผสาน Hyaluronic Acid 8 โมเลกุลและ Peptide Complex เติมความชุ่มชื้นและเสริมเกราะป้องกันผิว',
    image: img('photo-1620916566398-39f1143ab7be'),
    sizes: ['30 ml', '50 ml'],
    colors: [
      { name: 'สูตร Original', hex: '#E8F1F5', image: img('photo-1620916566398-39f1143ab7be') },
      { name: 'สูตร Calming', hex: '#E6F0EC', image: img('photo-1608248597279-f99d160bfcbc') },
    ],
    sizeChart: {
      unit: 'มล.',
      note: 'ปราศจากแอลกอฮอล์ พาราเบน และน้ำหอม ผ่านการทดสอบแพทย์ผิวหนัง',
      columns: ['ขนาด', 'ปริมาณสุทธิ', 'ระยะเวลาใช้'],
      rows: [
        ['30 ml', '30 มล.', '1.5 - 2 เดือน'],
        ['50 ml', '50 มล.', '3 - 4 เดือน'],
      ],
    },
    matches: ['sf-18', 'sf-22'],
  },
  {
    id: 'sf-29',
    name: 'แจกันเซรามิกปั้นมือทรงมินิมอล',
    category: 'home_decor',
    price: 950,
    description:
      'เซรามิกเนื้อด้านสไตล์นอร์ดิก ใส่ดอกไม้สดหรือดอกไม้แห้งตกแต่งโต๊ะทำงานและห้องนั่งเล่นได้อย่างลงตัว',
    image: img('photo-1578500494198-246f612d3b3d'),
    sizes: ['S (18 ซม.)', 'M (24 ซม.)'],
    colors: [
      { name: 'ขาวทราย', hex: '#EDE8E0', image: img('photo-1578500494198-246f612d3b3d') },
      { name: 'เทาหิน', hex: '#9CA3AF', image: img('photo-1612196808214-b8e1d6145a8c') },
    ],
    sizeChart: {
      unit: 'ซม.',
      note: 'เคลือบกันน้ำภายใน 100% สามารถใส่น้ำได้',
      columns: ['ขนาด', 'ความสูง', 'ปากแจกัน', 'ฐาน'],
      rows: [
        ['S (18 ซม.)', '18 ซม.', '5.5 ซม.', '9 ซม.'],
        ['M (24 ซม.)', '24 ซม.', '7.0 ซม.', '11 ซม.'],
      ],
    },
    matches: ['sf-21', 'sf-22'],
  },
  {
    id: 'sf-30',
    name: 'แท่นชาร์จไร้สายผ้าทอ 3-in-1',
    category: 'gadgets',
    price: 1690,
    description:
      'ชาร์จสมาร์ทโฟน นาฬิกา และหูฟังได้พร้อมกันในแท่นเดียว หุ้มผ้าทอพรีเมียมกันรอยขีดข่วน',
    image: img('photo-1586816879360-004f5b0c51e5'),
    sizes: ['Standard (15W)'],
    colors: [
      { name: 'เทาผ้าทอ', hex: '#6B7280', image: img('photo-1586816879360-004f5b0c51e5') },
      { name: 'กรมท่า', hex: '#0F2942', image: img('photo-1615526675159-e248c3021d3f') },
    ],
    sizeChart: {
      unit: 'มม. / W',
      note: 'รองรับมาตรฐาน Qi Fast Charge สำหรับ iOS และ Android',
      columns: ['รุ่น', 'ขนาดแท่น', 'กำลังไฟรวม', 'พอร์ตเข้า'],
      rows: [['Standard (15W)', '160 × 85 × 12 มม.', '25W Max', 'USB-C']],
    },
    matches: ['sf-24', 'sf-26'],
  },
];

export const SIZES = ['S', 'M', 'L', 'XL'];

export function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id) ?? null;
}

export function getCategoryLabel(categoryId) {
  return CATEGORIES.find((category) => category.id === categoryId)?.label ?? categoryId;
}

export function getStyleMatches(product, catalog = PRODUCTS) {
  if (!product?.matches) return [];
  return product.matches
    .map((id) => catalog.find((item) => item.id === id))
    .filter(Boolean)
    .slice(0, 2);
}
