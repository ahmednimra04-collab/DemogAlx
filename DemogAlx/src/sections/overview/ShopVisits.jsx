import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fNumber } from 'src/utils/format-number';

import Chart, { useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

export default function ShopVisits({ title, subheader, chart, sx, ...other }) {
  const theme = useTheme();

  const { series = [], colors } = chart;

  const chartColors = colors ?? [theme.palette.secondary.main, theme.palette.primary.main];

  const total = series.reduce((sum, item) => sum + item.value, 0);

  const chartOptions = useChart({
    colors: chartColors,
    labels: series.map((item) => item.label),
    legend: { show: false },
    stroke: { width: 2, colors: ['#FFFFFF'] },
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
          size: '72%',
          labels: {
            show: true,
            name: {
              color: theme.palette.text.secondary,
              fontSize: '12px',
              fontWeight: 500,
            },
            value: {
              color: theme.palette.text.primary,
              fontFamily: theme.typography.fontSecondaryFamily,
              fontSize: '30px',
              fontWeight: 500,
            },
            total: {
              show: true,
              label: 'Total visits',
              color: theme.palette.text.secondary,
              fontSize: '12px',
              fontWeight: 500,
              formatter: () => fNumber(total),
            },
          },
        },
      },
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
          series={series.map((item) => item.value)}
          options={chartOptions}
          height={236}
          width="100%"
        />
      </Box>

      <Stack sx={{ mt: 1 }}>
        {series.map((item, index) => {
          const percent = total ? Math.round((item.value / total) * 100) : 0;

          return (
            <Stack
              key={item.label}
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{
                py: 1.5,
                borderTop: index === 0 ? 'none' : '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: chartColors[index],
                }}
              />

              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {item.label}
              </Typography>

              <Box sx={{ flexGrow: 1 }} />

              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {fNumber(item.value)}
              </Typography>

              <Typography variant="caption" sx={{ width: 36, textAlign: 'right', color: 'text.secondary' }}>
                {percent}%
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}

ShopVisits.propTypes = {
  chart: PropTypes.object,
  subheader: PropTypes.string,
  sx: PropTypes.object,
  title: PropTypes.string,
};
