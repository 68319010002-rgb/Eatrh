export const COUPONS = [
  {
    code: 'WELCOME100',
    discount: 100,
    minSpend: 500,
    label: 'ลด ฿100 เมื่อช้อปครบ ฿500',
    badge: 'สมาชิกใหม่',
  },
  {
    code: 'LUXE20',
    percent: 20,
    minSpend: 1000,
    label: 'ลด 20% เมื่อช้อปครบ ฿1,000',
    badge: 'ยอดนิยม',
  },
  {
    code: 'FREESHIP',
    discount: 50,
    minSpend: 0,
    label: 'ส่วนลดค่าส่ง ฿50 ไม่มีขั้นต่ำ',
    badge: 'ส่งฟรี',
  },
  {
    code: 'FLASH50',
    discount: 150,
    minSpend: 800,
    label: 'Flash Deal ลด ฿150 เมื่อช้อปครบ ฿800',
    badge: 'เวลาจำกัด',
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
