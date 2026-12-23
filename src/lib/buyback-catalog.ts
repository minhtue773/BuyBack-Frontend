import 'server-only';
import maySeed from './seeds/may.json';
import tradeSeed from './seeds/thu-cu.json';
import {
  batteryUpgradeThreshold,
  sourceLabels,
  type BuybackCategory,
  type BuybackSource,
} from './buyback-types';

export type { BuybackCategory, BuybackSource } from './buyback-types';

export type BuybackConditionOption = { id: string; label: string; amount: number };
export type BuybackConditionGroup = {
  id: string;
  label: string;
  options: BuybackConditionOption[];
};
export type BuybackRateOption = { id: BuybackSource; label: string; rate: number };
export type BuybackBatteryDeduction = { min: number; max: number; amount: number };

export type BuybackModel = {
  id: string;
  category: BuybackCategory;
  name: string;
  status: string;
  basePrice: number;
  storage: string[];
  colors: string[];
  variantLabel: string;
  priceTable: Record<string, Record<string, number>>;
  priceMessages: Record<string, Record<string, string>>;
  otherCodeDiscount: Record<string, number>;
  otherCodeMessages: Record<string, string>;
  rateOptions: BuybackRateOption[];
  sourceRates: Partial<Record<BuybackSource, number>>;
  sourceRateOverrides: Record<string, Partial<Record<BuybackSource, number>>>;
  conditionGroups: BuybackConditionGroup[];
  batteryDeductions: BuybackBatteryDeduction[];
  batteryUpgradeThreshold: number;
  notes: string[];
  image?: string;
  hasBuybackPolicy: boolean;
};

export type PriceCatalogCategory =
  'iPhone cũ' | 'Máy new' | 'iPad' | 'MacBook' | 'Apple Watch' | 'Phụ kiện' | 'Android';

export type PriceCatalogItem = BuybackModel & {
  priceCategory: PriceCatalogCategory;
  group: string;
};

type SeedVariantPrice = { nhan: string; gia: number; chu?: string };
type SeedVariant = { thuoc: string[]; gia: SeedVariantPrice[]; khac?: boolean };
type SeedProduct = {
  id: string;
  loai: string;
  ten: string;
  tinhTrang?: string;
  nhom?: string;
  tab?: string;
  cotThuoc?: string[];
  bien?: SeedVariant[];
  them?: string[];
  ghiChu?: string;
};
type SeedTradeModel = {
  ten: string;
  pt?: number | number[];
  ptQt?: number;
  truThap?: number;
  truGiua?: number;
  truCao?: number;
  pinThap?: number;
  loi?: { bo: string; muc: { ten: string; tu: number; den: number }[] }[];
  ngoaiLe?: { nguon: 'mt' | 'ngoai' | 'qt'; pt: number; mau?: string; dl?: string }[];
  truPin?: number;
  nguongPin?: number;
  truPk?: number;
  dieuKien?: string;
  chiTiet?: string;
};
type MaySeed = { bg: { sp: SeedProduct[] }; anh: Record<string, string> };
type ThuCuSeed = {
  tc: {
    may: SeedTradeModel[];
    ipad: { dong: SeedTradeModel[]; ghiChu?: string };
    macbook: { dong: SeedTradeModel[]; ghiChu?: string };
    cu: { dong: SeedTradeModel[]; ghiChu?: string };
    moi: {
      pt: number;
      ngay: number;
      dong: { ten: string; nhanNgoai?: boolean }[];
      ghiChu?: string;
    };
    ghiChu?: string;
  };
};

export type BuybackRawData = { may: MaySeed; thuCu: ThuCuSeed };
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const productCategory: Record<string, BuybackCategory> = {
  'iphone-cu': 'iPhone',
  'iphone-moi': 'Máy new',
  ipad: 'iPad',
  macbook: 'MacBook',
  watch: 'Watch',
  pk: 'Phụ kiện',
  android: 'Android',
};
const priceCategory: Record<string, PriceCatalogCategory> = {
  'iphone-cu': 'iPhone cũ',
  'iphone-moi': 'Máy new',
  ipad: 'iPad',
  macbook: 'MacBook',
  watch: 'Apple Watch',
  pk: 'Phụ kiện',
  android: 'Android',
};

function parseDiscount(text?: string) {
  if (!text || !/giảm/i.test(text)) return 0;
  const match = text.match(/[\d.]+\s*(?:k|tr)?/i)?.[0];
  if (!match) return 0;
  const number = Number(match.replace(/[^\d]/g, ''));
  if (/tr/i.test(match)) return number * 1_000_000;
  if (/k/i.test(match)) return number * 1_000;
  return number;
}

function matchIpadRule(productName: string, trade: ThuCuSeed['tc']) {
  const item = normalize(productName);
  return trade.ipad.dong.find((rule) => {
    const name = normalize(rule.ten);
    const family = ['pro', 'air', 'mini'].find((word) => name.includes(word));
    if (family && !item.includes(family)) return false;
    if (name.includes('gen')) {
      const generation = name.match(/gen (\d+)/)?.[1];
      if (generation && item.includes(`gen ${generation}`)) return true;
      const chip = name.match(/a\d+/)?.[0];
      return !!chip && item.includes(chip);
    }
    if (name.includes('mini 6 7')) return /mini (6|7)/.test(item);
    const chips = name.match(/\bm\d+\b|\ba\d+\b/g) ?? [];
    if (chips.some((chip) => !item.includes(chip))) return false;
    const sizes = [...name.matchAll(/(?:^| )(\d{1,2}(?:\.\d)?)\s*(?:inch|in)?(?: |$)/g)]
      .map((match) => match[1])
      .filter((value) => ['11', '13', '12.9'].includes(value));
    if (
      sizes.length &&
      !sizes.some((size) => item.includes(size.replace('.', ' ')) || item.includes(size))
    ) {
      return false;
    }
    const generation = name.match(/\bair (\d+)\b/)?.[1];
    if (generation && !item.includes(`air ${generation}`)) return false;
    return true;
  });
}

function matchMacbookRule(productName: string, trade: ThuCuSeed['tc']) {
  const item = normalize(productName);
  const matches = trade.macbook.dong.filter((rule) => {
    const name = normalize(rule.ten);
    const family = name.includes('neo') ? 'neo' : name.includes('air') ? 'air' : 'pro';
    if (!item.includes(family)) return false;
    const generations = [...name.matchAll(/m(\d+)/g)].map((match) => match[1]);
    if (generations.length && !generations.some((generation) => item.includes(`m${generation}`)))
      return false;
    const sizeMatches = [...name.matchAll(/(\d{1,2}(?:\.\d)?)\s*(?:inch|in)?(?= |$)/g)]
      .map((match) => match[1])
      .filter((size) => ['13', '14', '15', '16'].includes(size));
    if (sizeMatches.length && !sizeMatches.some((size) => item.includes(size))) return false;
    const requiresProChip = name.includes('pro max');
    if (requiresProChip && !/m\s*\d+\s*(pro|max)/.test(item)) return false;
    return true;
  });
  const hasProChip = /m\s*\d+\s*(pro|max)/.test(item);
  return hasProChip
    ? (matches.find((rule) => normalize(rule.ten).includes('pro max')) ?? matches[0])
    : matches.find((rule) => !normalize(rule.ten).includes('pro max'));
}

function findRule(product: SeedProduct, trade: ThuCuSeed['tc']): SeedTradeModel | undefined {
  if (product.loai === 'iphone-cu') {
    const name = normalize(product.ten.replace(/^iphone\s*/i, '').replace(/^ipx$/i, 'x'));
    return trade.may.find((rule) => normalize(rule.ten) === name);
  }
  if (product.loai === 'iphone-moi') {
    return trade.moi.dong.some((row) => normalize(row.ten) === 'iphone')
      ? { ten: product.ten, pt: trade.moi.pt }
      : undefined;
  }
  if (product.loai === 'ipad') return matchIpadRule(product.ten, trade);
  if (product.loai === 'macbook') return matchMacbookRule(product.ten, trade);
  if (product.loai === 'watch')
    return trade.cu.dong.find((rule) => normalize(rule.ten) === 'apple watch');
  if (product.loai === 'pk') {
    const name = normalize(product.ten);
    return trade.cu.dong.find(
      (rule) =>
        (name.includes('airpods') && normalize(rule.ten) === 'airpods') ||
        (name.includes('pencil') && normalize(rule.ten).startsWith('pencil'))
    );
  }
  return undefined;
}

function sourceRatesFor(
  product: SeedProduct,
  rule?: SeedTradeModel
): Partial<Record<BuybackSource, number>> {
  if (!rule) return {};
  if (product.loai === 'iphone-moi') {
    const value = typeof rule.pt === 'number' ? rule.pt / 100 : 0;
    return { local: value };
  }
  if (typeof rule.pt === 'number') {
    return {
      local: rule.pt / 100,
      domestic: rule.pt / 100,
      international: (rule.ptQt ?? rule.pt) / 100,
    };
  }
  const rates = rule.pt ?? [];
  return {
    local: (rates[0] ?? 0) / 100,
    domestic: (rates[1] ?? rates[0] ?? 0) / 100,
    international: (rates[2] ?? rates[1] ?? rates[0] ?? 0) / 100,
    ...(rates[3] !== undefined ? { level4: rates[3] / 100 } : {}),
  };
}

function rateOverrides(rule: SeedTradeModel | undefined, variants: string[], storage: string[]) {
  const overrides: Record<string, Partial<Record<BuybackSource, number>>> = {};
  for (const exception of rule?.ngoaiLe ?? []) {
    const source: BuybackSource =
      exception.nguon === 'mt'
        ? 'local'
        : exception.nguon === 'ngoai'
          ? 'domestic'
          : 'international';
    const variant = variants.find((candidate) =>
      normalize(candidate).includes(normalize(exception.mau ?? ''))
    );
    const storages = exception.dl
      ? storage.filter((candidate) => normalize(candidate) === normalize(exception.dl!))
      : storage;
    for (const size of storages) {
      const key = `${size}|${variant ?? ''}`;
      overrides[key] = { ...overrides[key], [source]: exception.pt / 100 };
    }
  }
  return overrides;
}

function conditionGroups(rule?: SeedTradeModel): BuybackConditionGroup[] {
  const groups = (rule?.loi ?? []).map((group, groupIndex) => ({
    id: `condition-${groupIndex}`,
    label: group.bo,
    options: group.muc.map((item, index) => ({
      id: `condition-${groupIndex}-${index}`,
      label:
        item.tu === item.den
          ? item.ten
          : `${item.ten} (${formatVnd(item.tu)}–${formatVnd(item.den)})`,
      // For a range, use the maximum deduction so the estimate remains conservative.
      amount: item.den,
    })),
  }));
  if (rule?.truPk) {
    groups.push({
      id: 'missing-accessories',
      label: 'Phụ kiện',
      options: [
        {
          id: 'missing-accessories-deduction',
          label: 'Thiếu phụ kiện (mức theo bảng)',
          amount: rule.truPk,
        },
      ],
    });
  }
  return groups;
}

function batteryRules(rule?: SeedTradeModel): BuybackBatteryDeduction[] {
  if (rule?.truPin && rule.nguongPin !== undefined) {
    return [{ min: 0, max: rule.nguongPin, amount: rule.truPin }];
  }
  if (rule?.pinThap === undefined) return [];
  return [
    { min: 0, max: rule.pinThap, amount: rule.truThap ?? 0 },
    { min: rule.pinThap + 1, max: 85, amount: rule.truGiua ?? 0 },
    { min: 86, max: 89, amount: rule.truCao ?? 0 },
  ].filter((item) => item.amount > 0 && item.min <= item.max);
}

function formatVnd(value: number) {
  return `${new Intl.NumberFormat('vi-VN').format(value)}₫`;
}

function productNotes(product: SeedProduct, rule?: SeedTradeModel) {
  return [product.ghiChu, ...(product.them ?? []), rule?.dieuKien, rule?.chiTiet]
    .filter((note): note is string => !!note?.trim())
    .map((note) => note.trim());
}

function toModel(product: SeedProduct, trade: ThuCuSeed['tc'], photos: MaySeed['anh']): PriceCatalogItem {
  const rule = findRule(product, trade);
  const variants = product.bien ?? [];
  const normalVariants = variants.filter((variant) => !variant.khac);
  const variantLabels = [
    ...new Set(
      normalVariants.map((variant) => variant.thuoc.filter(Boolean).join(' · ') || 'Mặc định')
    ),
    ...(variants.some((variant) => variant.khac) ? ['Các mã khác'] : []),
  ];
  const priceTable: Record<string, Record<string, number>> = {};
  const priceMessages: Record<string, Record<string, string>> = {};
  const otherCodeDiscount: Record<string, number> = {};
  const otherCodeMessages: Record<string, string> = {};
  const storages = new Set<string>();

  for (const variant of variants) {
    const label = variant.thuoc.filter(Boolean).join(' · ') || 'Mặc định';
    for (const price of variant.gia ?? []) {
      storages.add(price.nhan);
      if (variant.khac) {
        const discount = parseDiscount(price.chu);
        if (discount) otherCodeDiscount[price.nhan] = discount;
        if (price.chu) otherCodeMessages[price.nhan] = price.chu;
        continue;
      }
      priceTable[price.nhan] ??= {};
      priceTable[price.nhan][label] = price.gia;
      if (price.chu) {
        priceMessages[price.nhan] ??= {};
        priceMessages[price.nhan][label] = price.chu;
      }
    }
  }

  const allPrices = Object.values(priceTable)
    .flatMap((byVariant) => Object.values(byVariant))
    .filter((value) => value > 0);
  const sourceRates = sourceRatesFor(product, rule);
  const sourceOptions = (Object.entries(sourceRates) as [BuybackSource, number][]).map(
    ([id, rate], index) => ({
      id,
      label:
        id === 'level4'
          ? sourceLabels.level4
          : product.loai === 'iphone-moi'
            ? 'Máy new chưa kích hoạt'
            : product.loai === 'iphone-cu'
              ? sourceLabels[id]
              : `Mức ${index + 1} theo bảng`,
      rate,
    })
  );
  const nameKey = normalize(product.ten);
  const imageKey = Object.keys(photos).find(
    (key) => normalize(key) === nameKey || normalize(key).includes(nameKey)
  );
  const category = productCategory[product.loai] ?? 'iPhone';
  const priceCat = priceCategory[product.loai] ?? 'iPhone cũ';
  const defaultPrice = allPrices.length ? Math.max(...allPrices) : 0;
  const productOverrides = rateOverrides(rule, variantLabels, [...storages]);
  const mappedRuleNote =
    product.loai === 'ipad'
      ? trade.ipad.ghiChu
      : product.loai === 'macbook'
        ? trade.macbook.ghiChu
        : product.loai === 'watch' || product.loai === 'pk'
          ? trade.cu.ghiChu
          : product.loai === 'iphone-cu'
            ? trade.ghiChu
            : trade.moi.ghiChu;
  const notes = [...productNotes(product, rule), ...(mappedRuleNote ? [mappedRuleNote] : [])];

  return {
    id: product.id,
    category,
    priceCategory: priceCat,
    group: product.nhom || product.tab || category,
    name: product.ten,
    status: product.tinhTrang || '',
    basePrice: defaultPrice,
    storage: [...storages],
    colors: variantLabels,
    variantLabel: (product.cotThuoc ?? []).join(' / ') || 'Phiên bản',
    priceTable,
    priceMessages,
    otherCodeDiscount,
    otherCodeMessages,
    rateOptions: sourceOptions,
    sourceRates,
    sourceRateOverrides: productOverrides,
    conditionGroups: conditionGroups(rule),
    batteryDeductions: batteryRules(rule),
    batteryUpgradeThreshold,
    notes,
    image: imageKey ? photos[imageKey] : undefined,
    hasBuybackPolicy: !!rule && sourceOptions.length > 0,
  };
}

export function buildCatalog(rawData: BuybackRawData) {
  const products = rawData.may.bg.sp;
  const photos = rawData.may.anh;
  const trade = rawData.thuCu.tc;
  const priceCatalog: PriceCatalogItem[] = products
    .filter((product) => productCategory[product.loai] && product.loai !== 'bh')
    .map((product) => toModel(product, trade, photos));
  const buybackSeed: BuybackModel[] = priceCatalog
    .filter((model) => model.hasBuybackPolicy && model.basePrice > 0)
    .map(
      (model) =>
        Object.fromEntries(
          Object.entries(model).filter(([key]) => key !== 'priceCategory' && key !== 'group')
        ) as unknown as BuybackModel
    );
  return { priceCatalog, buybackSeed };
}

export const fallbackRawData: BuybackRawData = {
  may: maySeed as MaySeed,
  thuCu: tradeSeed as ThuCuSeed,
};
export const { priceCatalog, buybackSeed } = buildCatalog(fallbackRawData);

export function getTradeRate(
  model: BuybackModel,
  source: BuybackSource,
  storage: string,
  variant: string
) {
  return (
    model.sourceRateOverrides[`${storage}|${variant}`]?.[source] ?? model.sourceRates[source] ?? 0
  );
}
