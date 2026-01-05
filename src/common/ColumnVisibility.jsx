/**
 * ColumnVisibility Component
 * Multi-select dropdown for managing table column visibility.
 * Allows users to show/hide columns dynamically in data tables.
 * Stores visibility state in Redux for persistence across views.
 */

import React, { useEffect } from "react";
import {
  Checkbox,
  FormControl,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  Typography,
} from "@mui/material";
import { useDispatch } from "react-redux";
import { setVisibleCols } from "../redux/slices/commonSlice";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: { maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP, width: 200 },
  },
};

const ColumnVisibility = (props) => {
  const {
    getVisibleLeafColumns,
    getIsAllColumnsVisible,
    getToggleAllColumnsVisibilityHandler,
    getAllColumns,
  } = props;
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      setVisibleCols(
        getVisibleLeafColumns().filter(c => !c?.columnDef?.disable).map((column) => ({ key: column.id }))
      )
    );
  }, [getVisibleLeafColumns()]);

  useEffect(() => {
    const Listener = window.addEventListener("group", () => {
      if (Array.isArray(getAllColumns())) {
        getAllColumns().forEach((column) => {
          if (column.getIsGrouped() && !column.getIsVisible()) {
            column.getToggleVisibilityHandler();
          }
        });
      } else {
        console.error("getAllColumns is not an array:", getAllColumns());
      }
    });

    return () => {
      window.removeEventListener("group", Listener);
    };
  }, []);

  return (
    <FormControl sx={{ width: 200 }}>
      <Select
        id="column-hiding"
        multiple
        displayEmpty
        value={getVisibleLeafColumns()}
        input={
          <OutlinedInput
            id="select-column-hiding"
            placeholder="select column"
          />
        }
        renderValue={() => {
          if (getIsAllColumnsVisible()) {
            return (
              <Typography variant="subtitle1">All columns visible</Typography>
            );
          }

          if (getVisibleLeafColumns().length === 0) {
            return (
              <Typography variant="subtitle1">All columns hidden</Typography>
            );
          }

          return (
            <Typography variant="subtitle1">
              {getVisibleLeafColumns().length} column(s) visible
            </Typography>
          );
        }}
        MenuProps={MenuProps}
        size="small"
      >
        <MenuItem value="all" onClick={getToggleAllColumnsVisibilityHandler()}>
          <Checkbox checked={getIsAllColumnsVisible()} color="success" />
          <ListItemText primary="All Column" />
        </MenuItem>
        {getAllColumns().filter(c => !c?.columnDef?.disable).map(
          (column) =>
            column.columnDef.accessorKey && (
              <MenuItem
                key={column.id}
                value={column.id}
                onClick={column.getToggleVisibilityHandler()}
              >
                <Checkbox checked={column.getIsVisible()} color="success" />
                <ListItemText primary={column.columnDef.header} />
              </MenuItem>
            )
        )}
      </Select>
    </FormControl>
  );
};

export default ColumnVisibility;
