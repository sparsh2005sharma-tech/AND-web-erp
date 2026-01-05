/**
 * DrawerContent Component
 * Main content area of the navigation drawer.
 * Contains: Navigation menu, NavCard (help section), and NavUser (mobile only).
 * Uses SimpleBar for custom scrolling behavior.
 */

import React from 'react';
import { useSelector } from 'react-redux';
import useMediaQuery from '@mui/material/useMediaQuery';

import NavUser from './NavUser';
import NavCard from './NavCard';
import Navigation from './Navigation';
import SimpleBar from '../../../common/SimpleBar';



const DrawerContent=()=>{
  const {isOpen}=useSelector(state=>state.drawer);
  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));

  return (
    <>
      <SimpleBar sx={{ '& .simplebar-content': { display: 'flex', flexDirection: 'column' } }}>
        <Navigation />
        {isOpen && !downLG && <NavCard />}
      </SimpleBar>
      {downLG && <NavUser />}
    </>
  );
}


export default DrawerContent;
