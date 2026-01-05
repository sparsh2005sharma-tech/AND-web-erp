/**
 * SimpleBar Component
 * Custom scrollbar wrapper using simplebar-react library.
 * Provides consistent, styled scrollbars across browsers.
 * Theme-aware with different styling for light/dark modes.
 * Browser-only rendering with mobile fallback to native scrolling.
 */

import React from 'react';
import { alpha, styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import { BrowserView, MobileView } from 'react-device-detect';
import { THEME_MODE } from '../utilities/constant';
import { bool } from 'yup';


// root style
const RootStyle = styled(BrowserView)({
  flexGrow: 1,
  height: 'auto',
  maxHeight: '100%',
  overflow: 'hidden'
});

// scroll bar wrapper
const SimpleBarStyle = styled(SimpleBar)(({ theme }) => ({
  maxHeight: '100%',
  '& .simplebar-scrollbar': {
    '&:before': {
      background: alpha(theme.palette.grey[theme.palette.mode === THEME_MODE.DARK ? 200 : 500], 0.48)
    },
    '&.simplebar-visible:before': {
      opacity: 1
    }
  },
  '& .simplebar-track.simplebar-vertical': {
    width: 14
    // right: -6,
   

  },
  // '& .simplebar-track.simplebar-horizontal .simplebar-scrollbar': {

  //   height: 10,
    // bottom:- 2,
    // left: 2,
    // right: 20,
  // },

  '& .simplebar-content-wrapper': {
    paddingRight: 18,
  },
  '& .simplebar-track.simplebar-horizontal': {
    zIndex: 10
  },
  '& .simplebar-mask': {
    zIndex: 'inherit'
  }
}));

// ==============================|| SIMPLE SCROLL BAR ||============================== //

const SimpleBarScroll=({ children, sx, ...other })=>{
  return (
    <>
      <RootStyle>
        <SimpleBarStyle clickOnTrack={false} sx={sx} {...other} >
          {children}
        </SimpleBarStyle>
      </RootStyle>
      <MobileView>
        <Box sx={{ overflowX: 'auto', ...sx }} {...other}>
          {children}
        </Box>
      </MobileView>
    </>
  );
}


export default SimpleBarScroll;