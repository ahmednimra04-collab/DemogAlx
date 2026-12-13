import { styled } from '@mui/material/styles';
import InputBase from '@mui/material/InputBase';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

const StyledInput = styled(InputBase)(({ theme }) => ({
  width: 220,
  height: 38,
  fontSize: 14,
  borderRadius: 10,
  padding: theme.spacing(0, 1.5),
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.grey[300]}`,
  transition: theme.transitions.create(['border-color', 'box-shadow']),
  '&:hover': {
    borderColor: theme.palette.grey[400],
  },
  '&.Mui-focused': {
    borderColor: theme.palette.primary.main,
    boxShadow: '0 0 0 3px rgba(84, 40, 216, 0.08)',
  },
  '& input::placeholder': {
    color: theme.palette.text.disabled,
    opacity: 1,
  },
}));

// ----------------------------------------------------------------------

export default function Searchbar() {
  return (
    <StyledInput
      placeholder="Search"
      startAdornment={
        <Iconify
          icon="tabler:search"
          width={18}
          sx={{ mr: 1, color: 'text.disabled', flexShrink: 0 }}
        />
      }
      inputProps={{ 'aria-label': 'Search' }}
    />
  );
}
