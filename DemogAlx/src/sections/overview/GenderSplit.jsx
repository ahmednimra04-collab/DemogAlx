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

const DEFAULT_COLORS = ['#F0559B', '#4F7DF3'];

export default function GenderSplit({ title, subheader, chart, sx, ...other }) {
  const theme = useTheme();

  const { series = [], colors = DEFAULT_COLORS } = chart ?? {};

  const total = useMemo(
    () => series.reduce((sum, item) => sum + item.value, 0),
    [series]
  );

  const labels = useMemo(() => series.map((item) => item.label), [series]);

  const chartSeries = useMemo(() => series.map((item) => item.value), [series]);

  const chartConfig = useMemo(
    () => ({
      colors,
      labels,
      legend: { show: false },
      stroke: { width: 4, colors: ['#FFFFFF'] },
      fill: { type: 'solid', opacity: 1 },
      dataLabels: { enabled: false },
      tooltip: {
        theme: 'light',
        style: { fontSize: '12px' },
        y: {
          formatter: (value) => `${fNumber(value)} visits`,
        },
      },
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              name: {
                color: theme.palette.text.secondary,
                fontSize: '12px',
                fontWeight: 600,
                offsetY: -4,
              },
              value: {
                color: theme.palette.text.primary,
                fontFamily: theme.typography.fontSecondaryFamily,
                fontSize: '32px',
                fontWeight: 600,
                offsetY: 4,
              },
              total: {
                show: true,
                label: 'Total visits',
                color: theme.palette.text.secondary,
                fontSize: '12px',
                fontWeight: 600,
                formatter: () => fNumber(total),
              },
            },
          },
        },
      },
    }),
    [colors, labels, theme, total]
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
          'radial-gradient(circle at 100% 100%, rgba(240, 85, 155, 0.14), transparent 45%), radial-gradient(circle at 0% 0%, rgba(79, 125, 243, 0.12), transparent 45%), #FFFFFF',
        border: '1px solid rgba(227, 77, 151, 0.14)',
        ...sx,
      }}
      {...other}
    >
      <Box>
        <Typography variant="h6">{title}</Typography>

        {subheader && (
          <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
            {subheader}
          </Typography>
        )}
      </Box>

      <Box sx={{ my: 1 }}>
        <Chart
          type="donut"
          series={chartSeries}
          options={chartOptions}
          height={236}
          width="100%"
        />
      </Box>

      <Stack spacing={1.25} sx={{ mt: 1.5 }}>
        {series.map((item, index) => {
          const color = colors[index % colors.length] ?? theme.palette.primary.main;
          const percent = total ? Math.round((item.value / total) * 100) : 0;

          return (
            <Stack
              key={item.label}
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{
                px: 1.75,
                py: 1.25,
                borderRadius: 3,
                backgroundColor: alpha(color, 0.09),
                border: `1px solid ${alpha(color, 0.14)}`,
              }}
            >
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: color,
                  boxShadow: `0 0 0 3px ${alpha(color, 0.18)}`,
                }}
              />

              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {item.label}
              </Typography>

              <Box sx={{ flexGrow: 1 }} />

              <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {fNumber(item.value)}
              </Typography>

              <Box
                sx={{
                  minWidth: 48,
                  textAlign: 'center',
                  px: 1,
                  py: 0.35,
                  borderRadius: 999,
                  backgroundColor: alpha(color, 0.16),
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color }}>
                  {percent}%
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}

GenderSplit.propTypes = {
  chart: PropTypes.object,
  subheader: PropTypes.string,
  sx: PropTypes.object,
  title: PropTypes.string,
};
