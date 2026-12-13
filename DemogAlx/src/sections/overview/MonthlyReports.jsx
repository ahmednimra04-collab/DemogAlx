import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fNumber } from 'src/utils/format-number';

import Chart, { useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

export default function MonthlyReports({ title, subheader, chart, sx, ...other }) {
  const theme = useTheme();

  const { labels = [], series = [], colors } = chart;

  const chartColors = colors ?? [theme.palette.primary.main, '#D9A7C3'];

  const chartSeries = series.map((item) => ({ name: item.name, data: item.data ?? [] }));

  const chartOptions = useChart({
    colors: chartColors,
    legend: { show: false },
    stroke: { width: 0 },
    fill: { type: 'solid', opacity: 1 },
    plotOptions: {
      bar: {
        columnWidth: '38%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
      },
    },
    xaxis: {
      categories: labels,
      labels: {
        style: {
          colors: theme.palette.text.secondary,
          fontSize: '12px',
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
      strokeDashArray: 0,
      borderColor: theme.palette.divider,
      xaxis: { lines: { show: false } },
      padding: { left: 8, right: 8 },
    },
  });

  return (
    <Card
      sx={{
        p: { xs: 2.5, md: 3.5 },
        height: 1,
        display: 'flex',
        flexDirection: 'column',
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
            <Stack key={item.name} direction="row" spacing={0.75} alignItems="center">
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: chartColors[index],
                }}
              />

              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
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

MonthlyReports.propTypes = {
  chart: PropTypes.object,
  subheader: PropTypes.string,
  sx: PropTypes.object,
  title: PropTypes.string,
};
