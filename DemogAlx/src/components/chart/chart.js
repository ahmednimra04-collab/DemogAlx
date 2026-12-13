import { memo } from 'react';
import ApexChart from 'react-apexcharts';

import { alpha, styled } from '@mui/material/styles';

// ----------------------------------------------------------------------

const Chart = styled(ApexChart)(({ theme }) => ({
  '& .apexcharts-canvas': {
    // Tooltip
    '& .apexcharts-tooltip': {
      color: theme.palette.text.primary,
      backgroundColor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      boxShadow: theme.customShadows.dropdown,
      borderRadius: 10,
      '&.apexcharts-theme-light': {
        borderColor: theme.palette.divider,
        backgroundColor: theme.palette.background.paper,
      },
    },
    '& .apexcharts-xaxistooltip': {
      backgroundColor: theme.palette.background.paper,
      borderColor: theme.palette.divider,
      color: theme.palette.text.primary,
      boxShadow: theme.customShadows.dropdown,
      borderRadius: 10,
      '&:before': {
        borderBottomColor: theme.palette.divider,
      },
      '&:after': {
        borderBottomColor: theme.palette.background.paper,
      },
    },
    '& .apexcharts-tooltip-title': {
      fontWeight: theme.typography.fontWeightSemiBold,
      backgroundColor: theme.palette.grey[100],
      borderBottom: `1px solid ${theme.palette.divider}`,
      color: theme.palette.text.secondary,
    },

    // LEGEND
    '& .apexcharts-legend': {
      padding: 0,
    },
    '& .apexcharts-legend-series': {
      display: 'inline-flex !important',
      alignItems: 'center',
    },
    '& .apexcharts-legend-marker': {
      marginRight: 8,
    },
    '& .apexcharts-legend-text': {
      lineHeight: '18px',
      textTransform: 'capitalize',
    },
    '& .apexcharts-text': {
      fill: theme.palette.text.secondary,
    },
    '& .apexcharts-yaxis-label, & .apexcharts-xaxis-label': {
      fill: alpha(theme.palette.text.secondary, 0.9),
    },
  },
}));

export default memo(Chart);
