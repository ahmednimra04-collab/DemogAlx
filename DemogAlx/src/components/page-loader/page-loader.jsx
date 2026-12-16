import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

// ----------------------------------------------------------------------

export default function PageLoader() {
  return (
    <Box
      role="status"
      aria-label="Loading"
      sx={{
        minHeight: '100vh',
        width: 1,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <CircularProgress
        size={38}
        thickness={4.5}
        sx={{
          color: 'primary.main',
          '& .MuiCircularProgress-circle': {
            strokeLinecap: 'round',
          },
        }}
      />
    </Box>
  );
}
