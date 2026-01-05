/**
 * GroupingOptions Component
 * Multi-select dropdown for managing table row grouping.
 * Allows users to group data by multiple columns dynamically.
 * Integrates with table APIs to apply grouping transformations.
 */

import React from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: { maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP, width: 200 }
  }
};

const GroupingOptions = ({ groupingColumns=[], onGroupingChange,getAllColumns }) => {
  const [selectedGrouping, setSelectedGrouping] = React.useState([]);

  const handleGroupingChange = (event) => {
    setSelectedGrouping(event.target.value);
    onGroupingChange(event.target.value);
    window.dispatchEvent(new CustomEvent("group"));
    
  };
  const groupedColumnKeys = new Set(groupingColumns.map(col => col.key));

// Filter columns to include only those present in groupingColumns
const filteredColumns = getAllColumns().filter(col => groupedColumnKeys.has(col.id));

  return (
    <FormControl sx={{ width: 200 }}>
      <Select
        id="grouping-options"
        multiple
        displayEmpty
        value={selectedGrouping}
        onChange={handleGroupingChange}
        input={
          <OutlinedInput
            id="select-grouping-options"
            placeholder="Select columns to group by"
          />
        }
        renderValue={() => {
          if (selectedGrouping?.length === 0) {
            return <Typography variant="subtitle1">No col. for Grouping</Typography>;
          }
          return (
            <Typography variant="subtitle1">
              {selectedGrouping?.length} col(s) for Grouping
            </Typography>
          );
        }}
        MenuProps={MenuProps}
        size="small"
      >
        {filteredColumns?.map((column) => (
          <MenuItem key={column.id} value={column.id} onClick={column.getToggleVisibilityHandler()}>
            <Checkbox
              checked={column.getIsGrouped()}
              color="success"
            />
            <ListItemText primary={column.columnDef.header} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default GroupingOptions;


// import React,{useEffect} from "react";
// import {
//   Checkbox,
//   FormControl,
//   ListItemText,
//   MenuItem,
//   OutlinedInput,
//   Select,
//   Typography,
// } from "@mui/material";
// import { useDispatch } from "react-redux";
// import { setVisibleCols } from "../redux/slices/commonSlice";

// const ITEM_HEIGHT = 48;
// const ITEM_PADDING_TOP = 8;
// const MenuProps = {
//   PaperProps: {
//     style: { maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP, width: 200 },
//   },
// };

// const ColumnVisibility = (props) => {
//   const {
//     getVisibleLeafColumns,
//     getIsAllColumnsVisible,
//     getToggleAllColumnsVisibilityHandler,
//     getAllColumns,
//   }=props;
// const dispatch = useDispatch();

// useEffect(() => {
//   dispatch(setVisibleCols(getVisibleLeafColumns().map((column) => ({ key: column.id }))));
// }, [getVisibleLeafColumns()]);

//   return (
//     <FormControl sx={{ width: 200 }}>
//       <Select
//         id="column-hiding"
//         multiple
//         displayEmpty
//         value={getVisibleLeafColumns()}
//         input={
//           <OutlinedInput
//             id="select-column-hiding"
//             placeholder="select column"
//           />
//         }
//         renderValue={() => {
//           if (getIsAllColumnsVisible()) {
//             return (
//               <Typography variant="subtitle1">All columns visible</Typography>
//             );
//           }

//           if (getVisibleLeafColumns().length === 0) {
//             return (
//               <Typography variant="subtitle1">All columns hidden</Typography>
//             );
//           }

//           return (
//             <Typography variant="subtitle1">
//               {getVisibleLeafColumns().length} column(s) visible
//             </Typography>
//           );
//         }}
//         MenuProps={MenuProps}
//         size="small"
//       >
//         <MenuItem value="all" onClick={getToggleAllColumnsVisibilityHandler()}>
//           <Checkbox checked={getIsAllColumnsVisible()} color="success" />
//           <ListItemText primary="All Column" />
//         </MenuItem>
//         {getAllColumns().map(
//           (column) =>
//             column.columnDef.accessorKey && (             
//               <MenuItem
//                 key={column.id}
//                 value={column.id}
//                 onClick={column.getToggleVisibilityHandler()}
//               >
//                 <Checkbox checked={column.getIsVisible()} color="success" />
//                 <ListItemText primary={column.columnDef.header} />
//               </MenuItem>
//             )
//         )}
//       </Select>
//     </FormControl>
//   );
// };

// export default ColumnVisibility;

