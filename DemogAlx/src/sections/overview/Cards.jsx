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
      background: 'linear-gradient(135deg, #2F168F 0%, #5428D8 48%, #8B5CF6 100%)',
      border: '1px solid rgba(255, 255, 255, 0.14)',
      title: 'rgba(255, 255, 255, 0.84)',
      value: '#FFFFFF',
      caption: 'rgba(235, 230, 255, 0.92)',
      iconBg: 'rgba(255, 255, 255, 0.18)',
      iconFg: '#FFFFFF',
      iconShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.22)',
      bar: 'linear-gradient(90deg, #FFD166, #FF9F43)',
      track: 'rgba(255, 255, 255, 0.22)',
      shadow: '0 22px 44px -22px rgba(84, 40, 216, 0.75)',
      glow: 'rgba(255, 255, 255, 0.28)',
    },
    blue: {
      background: 'linear-gradient(145deg, #EEF5FF 0%, #DCEBFF 100%)',
      border: '1px solid rgba(79, 125, 243, 0.22)',
      title: '#3F5F9E',
      value: '#20386B',
      caption: '#4D6A9C',
      iconBg: 'linear-gradient(135deg, #4F7DF3 0%, #38BDF8 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(79, 125, 243, 0.8)',
      bar: 'linear-gradient(90deg, #4F7DF3, #38BDF8)',
      track: 'rgba(79, 125, 243, 0.16)',
      shadow: '0 20px 40px -26px rgba(79, 125, 243, 0.65)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    pink: {
      background: 'linear-gradient(145deg, #FFF1F7 0%, #FFE0EE 100%)',
      border: '1px solid rgba(240, 85, 155, 0.22)',
      title: '#A03B70',
      value: '#5E1A43',
      caption: '#9A5277',
      iconBg: 'linear-gradient(135deg, #F0559B 0%, #FF9F43 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(240, 85, 155, 0.8)',
      bar: 'linear-gradient(90deg, #F0559B, #FF8A5B)',
      track: 'rgba(240, 85, 155, 0.16)',
      shadow: '0 20px 40px -26px rgba(240, 85, 155, 0.6)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    amber: {
      background: 'linear-gradient(145deg, #FFF8E6 0%, #FFEDC2 100%)',
      border: '1px solid rgba(245, 165, 36, 0.26)',
      title: '#9A6B12',
      value: '#4B3306',
      caption: '#8E6B2A',
      iconBg: 'linear-gradient(135deg, #F5A524 0%, #FF7A59 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(245, 165, 36, 0.8)',
      bar: 'linear-gradient(90deg, #F5A524, #FF7A59)',
      track: 'rgba(245, 165, 36, 0.2)',
      shadow: '0 20px 40px -26px rgba(245, 165, 36, 0.65)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    mint: {
      background: 'linear-gradient(145deg, #E8FBF5 0%, #D2F5EA 100%)',
      border: '1px solid rgba(34, 199, 169, 0.24)',
      title: '#237C69',
      value: '#114A3E',
      caption: '#3C8273',
      iconBg: 'linear-gradient(135deg, #16B894 0%, #22C7A9 55%, #38BDF8 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(22, 184, 148, 0.8)',
      bar: 'linear-gradient(90deg, #16B894, #38BDF8)',
      track: 'rgba(34, 199, 169, 0.18)',
      shadow: '0 20px 40px -26px rgba(34, 199, 169, 0.6)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    lavender: {
      background: 'linear-gradient(145deg, #F3EEFF 0%, #E7DEFF 100%)',
      border: '1px solid rgba(124, 92, 252, 0.24)',
      title: '#5E46A8',
      value: '#33207A',
      caption: '#6D5A9E',
      iconBg: 'linear-gradient(135deg, #5428D8 0%, #7C5CFC 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(84, 40, 216, 0.8)',
      bar: 'linear-gradient(90deg, #5428D8, #7C5CFC)',
      track: 'rgba(124, 92, 252, 0.18)',
      shadow: '0 20px 40px -26px rgba(124, 92, 252, 0.6)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
  };

  const selected = tones[tone] ?? tones.lavender;

  return (
    <Card
      sx={{
        p: 3,
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        background: selected.background,
        border: selected.border,
        boxShadow: selected.shadow,
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: selected.shadow },
        '&::after': {
          content: '""',
          position: 'absolute',
          width: 150,
          height: 150,
          borderRadius: '50%',
          right: -54,
          top: -64,
          background: `radial-gradient(circle, ${selected.glow}, transparent 70%)`,
          pointerEvents: 'none',
        },
        ...sx,
      }}
      {...other}
    >
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={2}
        sx={{ position: 'relative', zIndex: 1 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ color: selected.title, fontWeight: 600 }}>
            {title}
          </Typography>

          <Typography
            sx={{
              mt: 1.5,
              fontFamily: theme.typography.fontSecondaryFamily,
              fontSize: { xs: 36, md: 42 },
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              color: selected.value,
            }}
          >
            {fNumber(total ?? 0)}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 42,
            height: 42,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            background: selected.iconBg,
            color: selected.iconFg,
            boxShadow: selected.iconShadow,
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Box sx={{ mt: 'auto', pt: 2.5, position: 'relative', zIndex: 1 }}>
        {typeof progress === 'number' && (
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 6,
              mb: 1.5,
              borderRadius: 999,
              backgroundColor: selected.track,
              '& .MuiLinearProgress-bar': { background: selected.bar, borderRadius: 999 },
            }}
          />
        )}

        <Typography variant="caption" sx={{ color: selected.caption, fontWeight: 500 }}>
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
  tone: PropTypes.oneOf(['dark', 'blue', 'pink', 'amber', 'mint', 'lavender']),
  total: PropTypes.number,
};
