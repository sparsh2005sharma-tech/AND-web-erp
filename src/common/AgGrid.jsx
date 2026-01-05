/**
 * AgGrid Component
 * Advanced data grid wrapper using AG Grid for React.
 * Features: sorting, filtering, pagination, column visibility,
 * quick filter, custom cell renderers, and theme integration.
 */

import React, { useMemo, useCallback, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  ClientSideRowModelModule,
  ModuleRegistry,
  PaginationModule,
  DateFilterModule,
  ValidationModule,
  CellStyleModule,
  TooltipModule,
  TextFilterModule,
  ColumnAutoSizeModule,
  QuickFilterModule,
  PinnedRowModule,
  themeQuartz,
} from "ag-grid-community";

import {
  Box,
  Checkbox,
  FormControl,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  Typography,
} from "@mui/material";

import {
  formatAmount,
  formatDate,
  formatFinancialYear,
  formatFullDateTime,
  textShorter,
} from "@/utilities/utils";
import imagePaths from "@/utilities/imagePaths";
import { ynMap } from "@/utilities/constant";
import DebouncedInput from "./DebouncedInput";
import MainCard from "./MainCard";

/* AG Grid styles (must be loaded once in app) */
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

/* Register AG Grid Modules */
ModuleRegistry.registerModules([
  PaginationModule,
  ClientSideRowModelModule,
  DateFilterModule,
  CellStyleModule,
  TooltipModule,
  TextFilterModule,
  ColumnAutoSizeModule,
  QuickFilterModule,
  PinnedRowModule,
  ...(process.env.NODE_ENV !== "production" ? [ValidationModule] : []),
]);

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 10;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 240,
    },
  },
};

const AgGrid = ({ data = [], isLoading = false, columns = [] }) => {
  const apiRef = useRef(null);
  const columnApiRef = useRef(null);

  const [globalFilter, setGlobalFilter] = useState("");
  const [columnsState, setColumnsState] = useState([]);

  /* Styles */
  const containerStyle = useMemo(
    () => ({ width: "100%", height: "80vh" }),
    []
  );
  const gridStyle = useMemo(() => ({ height: "100%", width: "100%" }), []);

  /* Default Column */
  const defaultColDef = useMemo(
    () => ({
      flex: 1,
      minWidth: 80,
      sortable: true,
      filter: true,
      resizable: true,
      tooltipShowDelay: 500,
    }),
    []
  );

  /* Grid Ready */
  const onGridReady = useCallback((params) => {
    apiRef.current = params.api;
    columnApiRef.current = params.columnApi;

    const initialCols = params.columnApi.getAllColumns().map((col) => ({
      id: col.getColId(),
      headerName: col.getColDef().headerName || col.getColId(),
      visible: col.isVisible(),
    }));

    setColumnsState(initialCols);
  }, []);

  /* Column Visibility Toggle */
  const toggleColumn = (colId) => {
    const columnApi = columnApiRef.current;
    const column = columnApi.getColumn(colId);
    columnApi.setColumnVisible(colId, !column.isVisible());

    setColumnsState((prev) =>
      prev.map((c) =>
        c.id === colId ? { ...c, visible: !c.visible } : c
      )
    );
  };

  const toggleAll = () => {
    const allVisible = columnsState.every((c) => c.visible);
    const columnApi = columnApiRef.current;

    columnsState.forEach((c) =>
      columnApi.setColumnVisible(c.id, allVisible ? false : true)
    );

    setColumnsState((prev) =>
      prev.map((c) => ({ ...c, visible: !allVisible }))
    );
  };

  /* Global Filter */
  const onGlobalFilterChange = useCallback((value) => {
    setGlobalFilter(value);
    apiRef.current?.setQuickFilter(value);
  }, []);

  /* Format Helpers */
  const fmt = (fn) => ({
    valueFormatter: ({ value }) => (value ? fn(value) : ""),
  });

  const tooltip = (fn) => ({
    tooltipValueGetter: ({ value }) => (value ? fn(value) : ""),
  });

  const qtyFmt = (field) => ({
    valueFormatter: ({ value, data }) => {
      if (value === null || value === undefined) return "";
      if (value === 0) return "-";
      return Number(value).toFixed(data?.[field] ?? 0);
    },
  });

  /* Column Types */
  const columnTypes = useMemo(
    () => ({
      date: {
        ...fmt(formatDate),
        ...tooltip(formatFullDateTime),
      },
      amt: {
        cellClass: "ag-right-aligned-cell",
        ...fmt(formatAmount),
      },
      finYear: fmt(formatFinancialYear),
      bool: {
        valueFormatter: ({ value }) => (value ? ynMap[value] || "" : ""),
        ...tooltip((v) => ynMap[v] || ""),
      },
      qty: qtyFmt("noOfDecimal"),
      qtyS: qtyFmt("noOfDecimalS"),
      rem: {
        valueFormatter: ({ value }) =>
          value ? textShorter(value, 50) : "",
        tooltipValueGetter: ({ value }) => value || "",
      },
      img: {
        cellRenderer: ({ value }) => (
          <Box
            component="img"
            src={value || imagePaths.Gallery}
            height={30}
            width={80}
            onError={(e) => (e.target.src = imagePaths.Gallery)}
            sx={{
              borderRadius: 1,
              boxShadow: 1,
              cursor: "pointer",
            }}
          />
        ),
      },
    }),
    []
  );

  /* Theme */
  const theme = useMemo(
    () =>
      themeQuartz.withParams({
        pinnedRowBorder: { width: 2 },
      }),
    []
  );

  const visibleIds = columnsState.filter((c) => c.visible).map((c) => c.id);
  const allVisible =
    columnsState.length > 0 && columnsState.every((c) => c.visible);
  const noneVisible =
    columnsState.length > 0 && columnsState.every((c) => !c.visible);

  return (
    <MainCard
      title={
        <DebouncedInput
          value={globalFilter}
          onFilterChange={onGlobalFilterChange}
          placeholder="Filter..."
        />
      }
      secondary={
        <FormControl sx={{ width: 240 }} size="small">
          <Select
            multiple
            displayEmpty
            value={visibleIds}
            input={<OutlinedInput placeholder="Select columns" />}
            renderValue={() => {
              if (allVisible) return <Typography>All columns visible</Typography>;
              if (noneVisible) return <Typography>All columns hidden</Typography>;
              return (
                <Typography>{visibleIds.length} column(s) visible</Typography>
              );
            }}
            MenuProps={MenuProps}
          >
            <MenuItem onClick={toggleAll}>
              <Checkbox checked={allVisible} />
              <ListItemText primary="All Columns" />
            </MenuItem>

            {columnsState.map((col) => (
              <MenuItem
                key={col.id}
                value={col.id}
                onClick={() => toggleColumn(col.id)}
              >
                <Checkbox checked={col.visible} />
                <ListItemText primary={col.headerName} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      }
      headerSX={{ py: 0.5 }}
      contentSX={{ py: 1 }}
    >
      <div style={containerStyle}>
        <div style={gridStyle} className="ag-theme-quartz">
          <AgGridReact
            rowData={data}
            columnDefs={columns}
            defaultColDef={defaultColDef}
            columnTypes={columnTypes}
            loading={isLoading}
            pagination
            paginationPageSize={20}
            onGridReady={onGridReady}
            enableRowPinning
            theme={theme}
          />
        </div>
      </div>
    </MainCard>
  );
};

export default AgGrid;
