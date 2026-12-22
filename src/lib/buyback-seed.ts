export type BuybackCategory = 'iPhone' | 'iPad' | 'MacBook' | 'Watch' | 'Máy new';

export type BuybackModel = {
  id: string;
  category: BuybackCategory;
  name: string;
  basePrice: number;
  storage: string[];
  colors: string[];
};

// Giá tham khảo để dựng giao diện; cần thay bằng bảng giá đã duyệt trước khi vận hành.
export const buybackSeed: BuybackModel[] = [
  { id: 'ip17pm', category: 'iPhone', name: 'iPhone 17 Pro Max', basePrice: 35500000, storage: ['256GB', '512GB', '1TB', '2TB'], colors: ['Cam vũ trụ', 'Xanh đậm', 'Bạc'] },
  { id: 'ip17p', category: 'iPhone', name: 'iPhone 17 Pro', basePrice: 31500000, storage: ['256GB', '512GB', '1TB'], colors: ['Cam vũ trụ', 'Xanh đậm', 'Bạc'] },
  { id: 'ip17', category: 'iPhone', name: 'iPhone 17', basePrice: 22500000, storage: ['256GB', '512GB'], colors: ['Đen', 'Trắng', 'Xanh', 'Tím'] },
  { id: 'ip16pm', category: 'iPhone', name: 'iPhone 16 Pro Max', basePrice: 28500000, storage: ['256GB', '512GB', '1TB'], colors: ['Titan sa mạc', 'Titan tự nhiên', 'Titan trắng', 'Titan đen'] },
  { id: 'ip16p', category: 'iPhone', name: 'iPhone 16 Pro', basePrice: 25200000, storage: ['128GB', '256GB', '512GB', '1TB'], colors: ['Titan sa mạc', 'Titan tự nhiên', 'Titan trắng', 'Titan đen'] },
  { id: 'ip16', category: 'iPhone', name: 'iPhone 16', basePrice: 17500000, storage: ['128GB', '256GB', '512GB'], colors: ['Đen', 'Trắng', 'Hồng', 'Xanh teal', 'Xanh lưu ly'] },
  { id: 'ip15pm', category: 'iPhone', name: 'iPhone 15 Pro Max', basePrice: 22500000, storage: ['256GB', '512GB', '1TB'], colors: ['Titan tự nhiên', 'Titan xanh', 'Titan trắng', 'Titan đen'] },
  { id: 'ip15', category: 'iPhone', name: 'iPhone 15', basePrice: 14200000, storage: ['128GB', '256GB', '512GB'], colors: ['Đen', 'Xanh', 'Vàng', 'Hồng', 'Xanh lá'] },
  { id: 'ipadpro13m4', category: 'iPad', name: 'iPad Pro 13-inch (M4)', basePrice: 26500000, storage: ['256GB', '512GB', '1TB', '2TB'], colors: ['Bạc', 'Đen không gian'] },
  { id: 'ipadair11m3', category: 'iPad', name: 'iPad Air 11-inch (M3)', basePrice: 14500000, storage: ['128GB', '256GB', '512GB', '1TB'], colors: ['Xám không gian', 'Ánh sao', 'Tím', 'Xanh'] },
  { id: 'ipad10', category: 'iPad', name: 'iPad (A16)', basePrice: 7800000, storage: ['128GB', '256GB', '512GB'], colors: ['Bạc', 'Xanh', 'Hồng', 'Vàng'] },
  { id: 'mba13m4', category: 'MacBook', name: 'MacBook Air 13-inch (M4)', basePrice: 21500000, storage: ['256GB', '512GB', '1TB', '2TB'], colors: ['Bạc', 'Ánh sao', 'Xanh đen', 'Midnight'] },
  { id: 'mba15m4', category: 'MacBook', name: 'MacBook Air 15-inch (M4)', basePrice: 26500000, storage: ['256GB', '512GB', '1TB', '2TB'], colors: ['Bạc', 'Ánh sao', 'Xanh đen', 'Midnight'] },
  { id: 'mbp14m4', category: 'MacBook', name: 'MacBook Pro 14-inch (M4)', basePrice: 32500000, storage: ['512GB', '1TB', '2TB'], colors: ['Bạc', 'Đen không gian'] },
  { id: 'mbp16m4', category: 'MacBook', name: 'MacBook Pro 16-inch (M4 Pro)', basePrice: 47500000, storage: ['512GB', '1TB', '2TB', '4TB'], colors: ['Bạc', 'Đen không gian'] },
  { id: 'watchs10', category: 'Watch', name: 'Apple Watch Series 10', basePrice: 6500000, storage: ['42mm', '46mm'], colors: ['Đen bóng', 'Vàng hồng', 'Bạc'] },
  { id: 'watchu2', category: 'Watch', name: 'Apple Watch Ultra 2', basePrice: 12500000, storage: ['49mm'], colors: ['Titan tự nhiên', 'Titan đen'] },
  { id: 'new16pm', category: 'Máy new', name: 'iPhone 16 Pro Max (New)', basePrice: 31500000, storage: ['256GB', '512GB', '1TB'], colors: ['Titan sa mạc', 'Titan tự nhiên', 'Titan trắng', 'Titan đen'] },
];

export const buybackDeductions = [
  { id: 'screen', label: 'Màn hình / cảm ứng', amount: 1200000 },
  { id: 'frame', label: 'Khung viền / kính lưng', amount: 600000 },
  { id: 'camera', label: 'Camera / Face ID', amount: 0 },
  { id: 'accessory', label: 'Thiếu phụ kiện đi kèm', amount: 0 },
];

export const sourceLabels = {
  local: 'Máy mua tại Minh Tuấn',
  domestic: 'Máy mua trong nước',
  international: 'Máy nước ngoài',
} as const;
