/**
 * MainDrawer Component
 * Collapsible navigation drawer with smooth open/close animations.
 * Theme-aware styling for both light and dark modes.
 * Features: auto-close on small screens, persistent/temporary drawer modes.
 * Contains DrawerHeader and DrawerContent with navigation menu.
 */

import { React, useMemo } from 'react';
import { useSelector,useDispatch } from 'react-redux';
import { styled } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";

import DrawerHeader from './DrawerHeader';
import DrawerContent from './DrawerContent';
import { DRAWER_WIDTH, THEME_MODE } from '@/utilities/constant';
import { setDrawer } from '@/redux/slices/drawerSlice';


const openedMixin = (theme) => ({
  width: DRAWER_WIDTH,
  borderRight: '1px solid',
  borderRightColor: theme.palette.divider,

  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen
  }),

  overflowX: 'hidden',
  boxShadow: theme.palette.mode === THEME_MODE.DARK ? theme.customShadows.z1 : 'none'
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen
  }),

  overflowX: 'hidden',
  width: theme.spacing(7.5),
  borderRight: 'none',
  boxShadow: theme.customShadows.z1
});


const MiniDrawerStyled = styled(Drawer, { shouldForwardProp: (prop) => prop !== 'open' })(({ theme, open }) => ({
  width: DRAWER_WIDTH,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  ...(open && {
    ...openedMixin(theme),
    '& .MuiDrawer-paper': openedMixin(theme)
  }),
  ...(!open && {
    ...closedMixin(theme),
    '& .MuiDrawer-paper': closedMixin(theme) 
  })
}));




// ==============================|| MAIN LAYOUT - DRAWER ||============================== //

const MainDrawer=({ window })=>{
  const dispatch = useDispatch();
  const {isOpen}=useSelector(state=>state.drawer) || {};
  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  // responsive drawer container
  const container = window !== undefined ? () => window().document.body : undefined;
  const drawerContent = useMemo(() => <DrawerContent />, []);
  const drawerHeader = useMemo(() => <DrawerHeader open={isOpen} />, [isOpen]);

  const toggleSidebar = (state) => {
    dispatch(setDrawer(state));
  };

  return (
    <Box component="nav" sx={{ flexShrink: { md: 0 }, zIndex: 1200 }} aria-label="mailbox folders">
      {!downLG ? (
        <MiniDrawerStyled variant="permanent" open={isOpen}>
          {drawerHeader}
          {drawerContent}
        </MiniDrawerStyled>
      ) : (
        <Drawer
          container={container}
          variant="temporary"
          open={isOpen}
          onClose={() => toggleSidebar(!isOpen)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', lg: 'none' },
            position:"relative",
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
              borderRight: '1px solid',
              borderRightColor: 'divider',
              backgroundImage: 'none',
              boxShadow: 'inherit',
            }
          }}
        >
          {drawerHeader}
          {drawerContent}
        </Drawer>
      )}
    </Box>
  );
}

export default MainDrawer;
