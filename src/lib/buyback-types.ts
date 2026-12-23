export type BuybackCategory =
  'iPhone' | 'iPad' | 'MacBook' | 'Watch' | 'Phụ kiện' | 'Máy new' | 'Android';
export type BuybackSource = 'local' | 'domestic' | 'international' | 'level4';

export const sourceLabels: Record<BuybackSource, string> = {
  local: 'Máy mua tại Minh Tuấn',
  domestic: 'Máy mua ngoài',
  international: 'Mã nước ngoài',
  level4: 'Mức 4 theo bảng',
};

export const batteryUpgradeThreshold = 90;
