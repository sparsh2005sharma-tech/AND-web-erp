/**
 * Footer Component
 * Application footer with copyright and external links.
 * Responsive layout adapting between mobile and desktop views.
 * Links to About Us and Contact Us pages on company website.
 */

import { Link as RouterLink } from 'react-router-dom';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';


export default function Footer() {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems="center" sx={{ p: '24px 16px 0px', mt: 'auto' }}>
      <Typography variant="caption">&copy; All rights reserved</Typography>
      <Stack spacing={1.5} direction="row" justifyContent="space-between" alignItems="center">
        <Link component={RouterLink} to="https://andsoftwares.com/about/" target="_blank" variant="caption" color="text.primary">
          About us
        </Link>
        <Link component={RouterLink} to="https://andsoftwares.com/contact/" target="_blank" variant="caption" color="text.primary">
          Contact us
        </Link>
      </Stack>
    </Stack>
  );
}
