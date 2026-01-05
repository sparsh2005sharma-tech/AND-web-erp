/**
 * Dot Component
 * Small circular indicator for status visualization.
 * Theme-aware coloring with filled or outlined variants.
 * Customizable size and additional styling through sx prop.
 */

import { useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import { getColors } from '../utilities/utils';

const Dot=({ color, size, variant, sx })=>{
  const theme = useTheme();
  const colors = getColors(theme, color || 'primary');
  const { main } = colors;

  return (
    <Box
      sx={{
        width: size || 8,
        height: size || 8,
        borderRadius: '50%',
        bgcolor: variant === 'outlined' ? '' : main,
        ...(variant === 'outlined' && { border: `1px solid ${main}` }),
        ...sx
      }}
    />
  );
}

export default Dot;
