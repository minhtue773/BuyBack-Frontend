export interface Option {
  id: string;
  title: string;
  block: boolean;
}

export const CHECK_SERVICES_OPTIONS: Option[] = [
  { id: 'fmip-on-off', title: 'FMiP ON/OFF 🔎', block: false },
  { id: 'icloud-clean-lost', title: 'iCloud CLEAN/LOST 🔎', block: false },
  { id: 'fmip-on-off-s2', title: 'FMiP ON/OFF (S2) 🔥', block: true },
  { id: 'icloud-clean-lost-s2', title: 'iCloud CLEAN/LOST (S2) 🔥', block: true },
  { id: 'apple-basic-info', title: 'Apple Basic Info 📱', block: false },
  { id: 'apple-basic-info-s2', title: 'Apple Basic Info (S2)', block: true },
  { id: 'sold-by-info', title: 'Sold By Info ⚡', block: false },
  { id: 'carrier-pro-sim-lock', title: 'Carrier Pro + SIM-Lock 🔒', block: true },
];
