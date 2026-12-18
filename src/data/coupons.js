export const COUPONS = [
  {
    code: 'WELCOME100',
    discount: 100,
    minSpend: 500,
    label: 'ลดทันที ฿100 เมื่อช้อปครบ ฿500',
    badge: 'สมาชิกใหม่',
    type: 'new',
    shortValue: '฿100',
  },
  {
    code: 'LUXE20',
    percent: 20,
    minSpend: 1000,
    label: 'ลด 20% เมื่อช้อปครบ ฿1,000',
    badge: 'ขายดี',
    type: 'percent',
    shortValue: '20%',
  },
  {
    code: 'VIP15',
    percent: 15,
    minSpend: 700,
    label: 'ลด 15% สำหรับสมาชิก BOUTIQUE ครบ ฿700',
    badge: 'VIP',
    type: 'percent',
    shortValue: '15%',
  },
  {
    code: 'FREESHIP',
    discount: 50,
    minSpend: 0,
    label: 'ส่วนลดค่าจัดส่ง ฿50 ไม่มีขั้นต่ำ',
    badge: 'ส่งฟรี',
    type: 'shipping',
    shortValue: 'ส่งฟรี',
  },
  {
    code: 'FLASH50',
    discount: 150,
    minSpend: 800,
    label: 'Flash Sale ลด ฿150 เมื่อช้อปครบ ฿800',
    badge: 'Flash Sale',
    type: 'flash',
    shortValue: '฿150',
  },
  {
    code: 'MIDNIGHT100',
    discount: 100,
    minSpend: 600,
    label: 'ดีลพิเศษลด ฿100 เมื่อช้อปครบ ฿600',
    badge: 'จำนวนจำกัด',
    type: 'flash',
    shortValue: '฿100',
  },
  {
    code: 'BUNDLE200',
    discount: 200,
    minSpend: 1800,
    label: 'ช้อปครบ ฿1,800 ลดเพิ่มทันที ฿200',
    badge: 'ซื้อครบลดเพิ่ม',
    type: 'bundle',
    shortValue: '฿200',
  },
  {
    code: 'MEGA300',
    discount: 300,
    minSpend: 2800,
    label: 'ช้อปใหญ่ครบ ฿2,800 ลดจุกๆ ฿300',
    badge: 'คุ้มสุด',
    type: 'bundle',
    shortValue: '฿300',
  },
  {
    code: 'BEAUTY50',
    discount: 80,
    minSpend: 500,
    label: 'หมวดสกินแคร์ & น้ำหอม ลด ฿80 ครบ ฿500',
    badge: 'Beauty',
    type: 'category',
    shortValue: '฿80',
  },
  {
    code: 'HOME100',
    discount: 120,
    minSpend: 900,
    label: 'หมวดของแต่งบ้าน & แกดเจ็ต ลด ฿120 ครบ ฿900',
    badge: 'Home & Tech',
    type: 'category',
    shortValue: '฿120',
  },
];

export function calculateDiscount(subtotal, couponCode, extraCoupons = []) {
  const code = (couponCode || '').trim().toUpperCase();
  if (!code) return { valid: false, amount: 0, message: 'กรุณากรอกโค้ดส่วนลด' };
  const allCoupons = [...COUPONS, ...(Array.isArray(extraCoupons) ? extraCoupons : [])];
  const coupon = allCoupons.find((item) => item.code === code);
  if (!coupon) return { valid: false, amount: 0, message: 'ไม่พบโค้ดส่วนลดนี้' };
  const spend = Number(subtotal) || 0;
  if (spend < coupon.minSpend) {
    return {
      valid: false,
      amount: 0,
      message: `ต้องช้อปครบ ฿${coupon.minSpend.toLocaleString('en-US')} เพื่อใช้โค้ด ${coupon.code}`,
    };
  }
  const raw = coupon.percent ? Math.round((spend * coupon.percent) / 100) : coupon.discount;
  const amount = Math.min(raw, spend);
  return {
    valid: true,
    amount,
    code: coupon.code,
    message: `ใช้โค้ด ${coupon.code} สำเร็จ ลด ฿${amount.toLocaleString('en-US')}`,
  };
}
