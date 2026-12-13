import { alpha } from '@mui/material/styles';

import { grey, common, primary } from './palette';

// ----------------------------------------------------------------------

export function customShadows() {
  return {
    z1: `0 1px 2px 0 ${alpha(grey[900], 0.04)}`,
    z4: `0 2px 6px -1px ${alpha(grey[900], 0.06)}`,
    z8: `0 4px 12px -2px ${alpha(grey[900], 0.07)}`,
    z12: `0 8px 20px -6px ${alpha(grey[900], 0.08)}`,
    z16: `0 12px 28px -10px ${alpha(grey[900], 0.1)}`,
    z20: `0 16px 36px -14px ${alpha(grey[900], 0.12)}`,
    z24: `0 20px 44px -18px ${alpha(grey[900], 0.14)}`,
    //
    card: `0 1px 2px 0 ${alpha(grey[900], 0.04)}, 0 12px 32px -24px ${alpha(grey[900], 0.18)}`,
    dropdown: `0 8px 24px -8px ${alpha(grey[900], 0.16)}`,
    dialog: `0 24px 64px -16px ${alpha(common.black, 0.24)}`,
    //
    primary: `0 8px 20px -10px ${alpha(primary.main, 0.4)}`,
  };
}
