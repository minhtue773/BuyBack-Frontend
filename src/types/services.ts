export interface Option {
  id: number;
  slug: string;
  title: string;
  block: boolean;
}

export const CHECK_SERVICES_OPTIONS: Option[] = [
  { id: 3, slug: 'fmip-on-off', title: 'FMiP ON/OFF 🔎', block: false },
  { id: 1, slug: 'icloud-clean-lost', title: 'iCloud CLEAN/LOST 🔎', block: true },
  { id: 2, slug: 'fmip-on-off-s2', title: 'FMiP ON/OFF (S2) 🔥', block: true },
  { id: 10, slug: 'icloud-clean-lost-s2', title: 'iCloud CLEAN/LOST (S2) 🔥', block: true },
  { id: 88, slug: 'apple-basic-info', title: 'Apple Basic Info 📱', block: false },
  { id: 14, slug: 'apple-basic-info-s2', title: 'Apple Basic Info (S2)', block: true },
  {
    id: 61,
    slug: 'carrier-pro-sim-lock',
    title: 'Carrier Pro + SIM-Lock 🔒',
    block: false,
  },
  { id: 19, slug: 'sold-by-info', title: 'Sold By Info ⚡', block: true },
];
