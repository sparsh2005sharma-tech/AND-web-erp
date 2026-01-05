/**
 * ScrollX Component
 * Styled div wrapper enabling horizontal scrolling for wide content.
 * Used for tables and content that exceeds viewport width.
 * Ensures full-width display with overflow handling.
 */

import { styled } from '@mui/material/styles';

const ScrollX = styled('div')({
  width: '100%',
  overflowX: 'auto',
  display: 'block'
});

export default ScrollX;
