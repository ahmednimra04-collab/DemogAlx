import { useMemo } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { fNumber } from 'src/utils/format-number';

import Chart, { useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

const DEFAULT_COLORS = ['#4F7DF3', '#F0559B'];

export default function AgeGroupVisits({ title, subheader, chart, sx, ...other }) {
  const theme = useTheme();

  const { labels = [], series = [], colors = DEFAULT_COLORS } = chart ?? {};

  const chartSeries = useMemo(
    () => series.map((item) => ({ name: item.name, data: item.data ?? [] })),
    [series]
  );

  const chartConfig = useMemo(
    () => ({
      colors,
      legend: { show: false },
      stroke: { width: 0 },
      fill: { type: 'solid', opacity: 1 },
      plotOptions: {
        bar: {
          columnWidth: '44%',
          borderRadius: 8,
          borderRadiusApplication: 'end',
        },
      },
      xaxis: {
        categories: labels,
        labels: {
          style: {
            colors: theme.palette.text.secondary,
            fontSize: '12px',
            fontWeight: 600,
          },
        },
      },
      yaxis: {
        tickAmount: 4,
        labels: {
          style: {
            colors: theme.palette.text.secondary,
            fontSize: '12px',
          },
          formatter: (value) => fNumber(Math.round(value)),
        },
      },
      tooltip: {
        theme: 'light',
        shared: true,
        intersect: false,
        style: { fontSize: '12px' },
        y: {
          formatter: (value) => `${fNumber(value)} visits`,
        },
      },
      grid: {
        strokeDashArray: 4,
        borderColor: alpha(theme.palette.primary.main, 0.1),
        xaxis: { lines: { show: false } },
        padding: { left: 8, right: 8 },
      },
    }),
    [colors, labels, theme]
  );

  const chartOptions = useChart(chartConfig);

  return (
    <Card
      sx={{
        p: { xs: 2.5, md: 3.5 },
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 100% 0%, rgba(124, 92, 252, 0.14), transparent 42%), radial-gradient(circle at 0% 100%, rgba(34, 199, 169, 0.1), transparent 40%), #FFFFFF',
        border: '1px solid rgba(84, 40, 216, 0.12)',
        ...sx,
      }}
      {...other}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
      >
        <Box>
          <Typography variant="h6">{title}</Typography>

          {subheader && (
            <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
              {subheader}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={2.5}>
          {chartSeries.map((item, index) => (
            <Stack key={item.name} direction="row" spacing={1} alignItems="center">
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: colors[index % colors.length],
                  boxShadow: `0 0 0 3px ${alpha(colors[index % colors.length], 0.18)}`,
                }}
              />

              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                {item.name}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>

      <Box sx={{ mt: 2, flexGrow: 1 }}>
        <Chart type="bar" series={chartSeries} options={chartOptions} height={320} width="100%" />
      </Box>
    </Card>
  );
}

AgeGroupVisits.propTypes = {
  chart: PropTypes.object,
  subheader: PropTypes.string,
  sx: PropTypes.object,
  title: PropTypes.string,
};
