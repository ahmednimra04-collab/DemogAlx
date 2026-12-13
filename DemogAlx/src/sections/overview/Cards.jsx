import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { fNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

export default function Cards({ title, total, caption, icon, progress, tone = 'lavender', sx, ...other }) {
  const theme = useTheme();

  const tones = {
    dark: {
      bg: theme.palette.grey[900],
      fg: theme.palette.common.white,
      bar: theme.palette.grey[900],
    },
    lavender: {
      bg: theme.palette.primary.lighter,
      fg: theme.palette.primary.main,
      bar: theme.palette.primary.main,
    },
    mint: {
      bg: theme.palette.success.lighter,
      fg: theme.palette.success.dark,
      bar: theme.palette.success.main,
    },
    pink: {
      bg: theme.palette.secondary.lighter,
      fg: theme.palette.secondary.dark,
      bar: theme.palette.secondary.main,
    },
  };

  const selected = tones[tone] ?? tones.lavender;

  return (
    <Card sx={{ p: 3, height: 1, display: 'flex', flexDirection: 'column', ...sx }} {...other}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {title}
          </Typography>

          <Typography
            sx={{
              mt: 1.5,
              fontFamily: theme.typography.fontSecondaryFamily,
              fontSize: { xs: 34, md: 38 },
              fontWeight: 500,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              color: 'text.primary',
            }}
          >
            {fNumber(total ?? 0)}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 40,
            height: 40,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            backgroundColor: selected.bg,
            color: selected.fg,
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Box sx={{ mt: 'auto', pt: 2.5 }}>
        {typeof progress === 'number' && (
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 4,
              mb: 1.5,
              backgroundColor: 'grey.200',
              '& .MuiLinearProgress-bar': { backgroundColor: selected.bar },
            }}
          />
        )}

        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {caption}
        </Typography>
      </Box>
    </Card>
  );
}

Cards.propTypes = {
  caption: PropTypes.string,
  icon: PropTypes.node,
  progress: PropTypes.number,
  sx: PropTypes.object,
  title: PropTypes.string,
  tone: PropTypes.oneOf(['dark', 'lavender', 'mint', 'pink']),
  total: PropTypes.number,
};
