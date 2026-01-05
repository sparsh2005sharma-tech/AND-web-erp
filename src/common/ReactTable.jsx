/*
 * ReactTable Component
 * Advanced table implementation using TanStack Table (React Table v8).
 * Features: sorting, filtering, pagination, grouping, column visibility, row expansion.
 * Supports cell editing, custom renderers, row selection, and XLSX export.
 * Highly customizable with toolbar integration and responsive design.
 */

import React, { useState, useEffect, useRef } from "react";
import {
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getGroupedRowModel,
  getExpandedRowModel,
  flexRender,
} from "@tanstack/react-table";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import TableFooter from "@mui/material/TableFooter";
import Tooltip from "@mui/material/Tooltip";
import Chip from "@mui/material/Chip";
import {
  DownOutlined,
  GroupOutlined,
  RightOutlined,
  UngroupOutlined,
  MinusOutlined,
  PushpinFilled,
  PushpinOutlined,
} from "@ant-design/icons";
import MainCard from "./MainCard";
import SimpleBarScroll from "./SimpleBar";
import ScrollX from "./ScrollX";
import TablePagination from "./TablePagination";
import Toolbar from "./toolbar";
import EmptyTable from "./EmptyTable";
import {
  countByDocument,
  formatAmount,
  formatDate,
  formatFinancialYear,
  formatFullDateTime,
  renderFooterWithCurrency,
  textShorter,
} from "../utilities/utils";
import imagePaths from "../utilities/imagePaths";
import { ynMap } from "../utilities/constant";
// import ChartView from "../../common/ChartView";

const ReactTable = (props) => {
  const {
    tableData = [],
    tableHeight = "calc(100vh - 200px)",
    onExport = () => {},
    onFilterClick = () => {},
    isFilterVisible = true,
    isExcelVisible = true,
    isPdfVisible = true,
    columns = [],
    groupingArray = [],
    initialSorting = [],
    initialPinning = [],
    isCreateVisible = false,
    isColVisDropDown = true,
    onCreate = () => {},
    top = true,
    onSave = () => {},
    onDelete = () => {},
    onEdit = () => {},
    generatePDF = () => {},
    isSummryFooter = false,
    isRegularFooter = false,
    currCalcObj = {},
    footerTitles = {},
    cardTitle = "",
    groupingColumns = [],
    customGroupStateFunction = () => {},
    sx = {},
    cardHeaderSx = {},
    cardContentSx = {},
    unRepeatedCols = [],
    columnsToCompare = [],
  } = props;
  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState(() => [...data]);
  const [selectedCell, setSelectedCell] = useState({});
  const [selectedRow, setSelectedRow] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [grouping, setGrouping] = useState(groupingArray);
  const [sorting, setSorting] = useState(initialSorting);
  const [columnVisibility, setColumnVisibility] = useState(
    columns.reduce((acc, col) => {
      acc[col.accessorKey] = col.isVisible ?? true;
      return acc;
    }, {})
  );
  const cellRefs = useRef({});
  const [showChart, setShowChart] = useState(false);
  const [columnPinning, setColumnPinning] = useState({
    left: initialPinning || [],
  });

  // console.log('clvs', columnVisibility);

  const getCommonPinningStyles = (column) => {
    const isPinned = column.getIsPinned();
    const isLastLeftPinnedColumn =
      isPinned === "left" && column.getIsLastColumn("left");
    const isFirstRightPinnedColumn =
      isPinned === "right" && column.getIsFirstColumn("right");

    return {
      boxShadow: isLastLeftPinnedColumn
        ? "-4px 0 4px -4px gray inset"
        : isFirstRightPinnedColumn
        ? "4px 0 4px -4px gray inset"
        : undefined,
      left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
      // right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
      // opacity: isPinned ? 0.95 : 1,
      position: isPinned ? "sticky" : "relative",
      width: column.getSize(),
      zIndex: isPinned ? 1 : 0,
      backgroundColor: isPinned ? "white" : "",
    };
  };

  const table = useReactTable({
    data,
    columns: columns,
    columnResizeMode: "onChange",
    // defaultColumn: {
    //   cell: EditableRow,
    // },
    state: {
      sorting,
      globalFilter,
      grouping,
      columnVisibility,
      columnPinning,
    },
    enableRowSelection: true,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    onGroupingChange: setGrouping,
    getExpandedRowModel: getExpandedRowModel(),
    getGroupedRowModel: getGroupedRowModel(),
    onColumnPinningChange: setColumnPinning,
    meta: {
      selectedRow,
      setSelectedRow,
      revertData: (rowIndex, revert) => {
        if (revert) {
          setData((old) =>
            old.map((row, index) =>
              index === rowIndex ? originalData[rowIndex] : row
            )
          );
        } else {
          setOriginalData((old) =>
            old.map((row, index) => (index === rowIndex ? data[rowIndex] : row))
          );
        }
      },
      updateData: (rowIndex, columnId, value) => {
        setData((old) =>
          old.map((row, index) => {
            if (index === rowIndex) {
              return {
                ...old[rowIndex],
                [columnId]: value,
              };
            }
            return row;
          })
        );
      },
      onSave,
      onDelete,
      // dpData,
      onEdit,
    },
  });

  let headers = [];
  table.getAllColumns().map(
    (columns) =>
      columns.columnDef.accessorKey &&
      headers.push({
        label:
          typeof columns.columnDef.header === "string"
            ? columns.columnDef.header
            : "#",
        key: columns.columnDef.accessorKey,
      })
  );

  useEffect(() => {
    const { rowIndex, colIndex } = selectedCell;
    const cellRef = cellRefs.current[`${rowIndex}-${colIndex}`];
    if (cellRef) {
      cellRef.focus();
    }
  }, [selectedCell]);
  useEffect(() => {
    setData(tableData);
  }, [tableData]);
  useEffect(() => {
    if (grouping.length > 0) {
      setColumnPinning({ left: [] });
    } else {
      setColumnPinning({ left: initialPinning });
    }
  }, [grouping]);

  const handleKeyDown = (e, rowIndex, colIndex) => {
    e.preventDefault();

    const keyMap = {
      ArrowUp: { row: -1, col: 0 },
      ArrowDown: { row: 1, col: 0 },
      ArrowLeft: { row: 0, col: -1 },
      ArrowRight: { row: 0, col: 1 },
    };

    const move = keyMap[e.key];

    if (move) {
      const newRowIndex = Math.max(
        0,
        Math.min(table.getRowModel().rows.length - 1, rowIndex + move.row)
      );
      const newColIndex = Math.max(
        0,
        Math.min(table.getAllColumns().length - 1, colIndex + move.col)
      );

      setSelectedCell({ rowIndex: newRowIndex, colIndex: newColIndex });
    }
  };
  const isFirstInGroup = (rowIndex) => {
    const rows = table.getRowModel().rows;

    // if (
    //   rowIndex === 0 ||
    //   ( !rows[0].original.mdocumentNo)
    // )
    //   return true;
    const currentRow = rows[rowIndex];
    const previousRow = rows[rowIndex - 1];
    // if (!previousRow || !currentRow.original || !previousRow.original)
    //   return true;

    return columnsToCompare.some(
      (columnKey) =>
        currentRow?.original[columnKey] !== previousRow?.original[columnKey]
    );
  };

  return (
    <MainCard
      content={false}
      sx={sx}
      title={cardTitle}
      divider={false}
      headerSX={cardHeaderSx}
      contentSX={cardContentSx}
    >
      <Toolbar
        globalFilter={globalFilter}
        onGlobalFilterChange={(value) => setGlobalFilter(String(value))}
        placeholder={`Search ${countByDocument(
          data,
          columnsToCompare
        )} records...`}
        onExport={onExport}
        onFilterClick={onFilterClick}
        isCreateVisible={isCreateVisible}
        isFilterVisible={isFilterVisible}
        isExcelVisible={isExcelVisible}
        isPdfVisible={isPdfVisible}
        isColVisDropDown={isColVisDropDown}
        isExpandable={true}
        getVisibleLeafColumns={table.getVisibleLeafColumns}
        getIsAllColumnsVisible={table.getIsAllColumnsVisible}
        getToggleAllColumnsVisibilityHandler={
          table.getToggleAllColumnsVisibilityHandler
        }
        getAllColumns={table.getAllColumns}
        onCreate={onCreate}
        onGroupingChange={(selected) => {
          setGrouping(selected);
        }}
        groupingColumns={groupingColumns}
        generatePDF={generatePDF}
        chartBtnProps={{
          grouping: grouping,
          state: { showChart, setShowChart },
        }}
      />
      <ScrollX>
        <Stack>
          {top && (
            <Box sx={{ px: 2, py: 1, marginTop: -1 }}>
              <TablePagination
                {...{
                  setPageSize: table.setPageSize,
                  setPageIndex: table.setPageIndex,
                  getState: table.getState,
                  getPageCount: table.getPageCount,
                }}
              />
            </Box>
          )}

          <TableContainer
            component={SimpleBarScroll}
            // sx={{ maxHeight: 544}}
            sx={{ maxHeight: tableHeight }}
            // sx={{
            //   maxHeight: "calc(100vh - 150px)",
            //   minHeight: "calc(100vh - 80px)",
            // }}
          >
            <Table
              size="small"
              {...{ style: { width: table.getCenterTotalSize(), } }}
            >
              <TableHead className="sticky-header">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers
                      .filter((header) => !header.column.columnDef.disable)
                      .map((header) => {
                        if (
                          header.column.columnDef.meta !== undefined &&
                          header.column.getCanSort()
                        ) {
                          Object.assign(header.column.columnDef.meta, {
                            className:
                              header.column.columnDef.meta.className +
                              " cursor-pointer prevent-select",
                          });
                        }
                        return (
                          <TableCell
                            key={header.id}
                            colSpan={header.colSpan}
                            {...header.column.columnDef.meta}
                            sx={{
                              position: "relative",
                              "&:hover::after": {
                                bgcolor: "primary.main",
                                width: 2,
                              },
                              whiteSpace: "nowrap",
                              borderBottomWidth: 0,
                            }}
                            style={{ ...getCommonPinningStyles(header.column) }}
                          >
                            {header.isPlaceholder ? null : (
                              <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                              >
                                {header.column.getCanGroup() && (
                                  <IconButton
                                    color={
                                      header.column.getIsGrouped()
                                        ? "error"
                                        : "primary"
                                    }
                                    onClick={header.column.getToggleGroupingHandler()}
                                    size="small"
                                    sx={{
                                      p: 0,
                                      width: 24,
                                      height: 24,
                                      fontSize: "1rem",
                                      mr: 0.75,
                                    }}
                                  >
                                    {header.column.getIsGrouped() ? (
                                      <UngroupOutlined />
                                    ) : (
                                      <GroupOutlined />
                                    )}
                                  </IconButton>
                                )}
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                                <Box
                                  {...{
                                    onMouseDown: header.getResizeHandler(),
                                    onTouchStart: header.getResizeHandler(),
                                  }}
                                  className={`resizer ${
                                    header.column.getIsResizing()
                                      ? "isResizing"
                                      : ""
                                  }`}
                                  sx={{
                                    position: "absolute",
                                    opacity: 0,
                                    zIndex: 1,
                                  }}
                                >
                                  <MinusOutlined
                                    style={{ transform: "rotate(90deg)" }}
                                  />
                                </Box>
                                {header.column.getCanPin() && (
                                  <IconButton
                                    color={
                                      header.column.getIsPinned()
                                        ? "success"
                                        : "default"
                                    }
                                    onClick={() => {
                                      header.column.getIsPinned()
                                        ? header.column.pin(false)
                                        : header.column.pin("left");
                                    }}
                                    sx={{
                                      p: 0,
                                      width: 24,
                                      height: 24,
                                      fontSize: "1rem",
                                      mr: 0.75,
                                    }}
                                  >
                                    {header.column.getIsPinned() ? (
                                      <PushpinFilled />
                                    ) : (
                                      <PushpinOutlined />
                                    )}
                                  </IconButton>
                                )}
                              </Stack>
                            )}
                          </TableCell>
                        );
                      })}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody>
                {table.getRowModel().rows.length > 0 ? (
                  table.getRowModel().rows.map((row, rowIndex) => {
                    return (
                      <TableRow
                        key={row.id}
                        onFocus={() => setSelectedRow(row)}
                        sx={{
                          "&:hover": {
                            backgroundColor:
                              "rgba(179, 176, 176, 0.08) !important",
                          },
                        }}
                      >
                        {row
                          .getVisibleCells()
                          .filter((cell) => !cell.column.columnDef.disable)
                          .map((cell, colIndex) => {
                            let bgcolor = "background.paper";
                            if (cell.getIsGrouped()) {
                              bgcolor = "primary.lighter";
                            } else if (cell.getIsAggregated()) {
                              bgcolor = "warning.lighter";
                            } else if (cell.getIsPlaceholder())
                              bgcolor = "error.lighter";
                            else if (row === selectedRow) {
                              bgcolor = "primary.lighter";
                            } else {
                              bgcolor = "inherit";
                            }

                            return (
                              <TableCell
                                ref={(el) => {
                                  cellRefs.current[`${rowIndex}-${colIndex}`] =
                                    el;
                                }}
                                key={cell.id}
                                {...cell.column.columnDef.meta}
                                onFocus={() =>
                                  setSelectedCell({ rowIndex, colIndex })
                                }
                                onKeyDown={(e) =>
                                  handleKeyDown(e, rowIndex, colIndex)
                                }
                                tabIndex={0}
                                sx={{
                                  bgcolor,
                                  width: cell.column.getSize(),
                                  whiteSpace: "nowrap",
                                  overflow: "visible",
                                  outline:
                                    selectedCell.rowIndex === rowIndex &&
                                    selectedCell.colIndex === colIndex
                                      ? "2px solid #6200ea"
                                      : "none",
                                  outlineOffset: -1,
                                }}
                                style={{
                                  ...getCommonPinningStyles(cell.column),
                                  zIndex:
                                    selectedCell.rowIndex === rowIndex &&
                                    selectedCell.colIndex === colIndex
                                      ? 5
                                      : getCommonPinningStyles(cell.column)?.zIndex || 0,
                                }}
                                {...(cell.getIsGrouped() &&
                                  cell.column.columnDef.meta === undefined && {
                                    style: { background: bgcolor },
                                  })}
                              >
                                {cell.getIsGrouped() ? (
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={0.5}
                                  >
                                    <IconButton
                                      color="secondary"
                                      onClick={row.getToggleExpandedHandler()}
                                      size="small"
                                      sx={{ p: 0, width: 24, height: 24 }}
                                    >
                                      {row.getIsExpanded() ? (
                                        <DownOutlined />
                                      ) : (
                                        <RightOutlined />
                                      )}
                                    </IconButton>
                                    <Box>
                                      {flexRender(
                                        cell.column.columnDef.cell,
                                        cell.getContext()
                                      )}
                                    </Box>{" "}
                                    <Box>({row.subRows.length})</Box>
                                    {customGroupStateFunction && (
                                      <Box>
                                        {customGroupStateFunction(
                                          row?.subRows ?? []
                                        )}
                                      </Box>
                                    )}
                                  </Stack>
                                ) : cell.getIsAggregated() ? (
                                  // renderCellContent(
                                  //   isFirstInGroup(rowIndex),
                                  //   unRepeatedCols,
                                  //   cell.column.id,
                                  //   flexRender(
                                  //     cell.column.columnDef.aggregatedCell ??
                                  //       cell.column.columnDef.cell,
                                  //     cell.getContext()
                                  //   ),
                                  //   cell.column.columnDef.type
                                  // )
                                  renderFlexContent(
                                    cell,
                                    flexRender(
                                      cell.column.columnDef.aggregatedCell ??
                                        cell.column.columnDef.cell,
                                      cell.getContext()
                                    )
                                  )
                                ) : cell.getIsPlaceholder() ? null : (
                                  renderCellContent(
                                    isFirstInGroup(rowIndex),
                                    unRepeatedCols,
                                    cell,
                                    flexRender(
                                      cell.column.columnDef.cell,
                                      cell.getContext()
                                    )
                                  )
                                )}
                              </TableCell>
                            );
                          })}
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={table.getAllColumns().length}>
                      <EmptyTable msg="No Data" />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>

              <TableFooter className="stickly-footer">
                {!grouping.length > 0 &&
                  isRegularFooter &&
                  table.getFooterGroups().map((footerGroup) => (
                    <TableRow key={footerGroup.id}>
                      {footerGroup.headers
                        .filter((header) => !header.column.columnDef.disable)
                        .map((footer, i) => (
                          <TableCell
                            key={footer.id}
                            colSpan={footer.colSpan}
                            {...footer.column.columnDef.meta}
                            sx={{
                              width: footer.column.getSize(),
                              whiteSpace: "nowrap",
                              borderBottomWidth: 0,
                            }}
                          >
                            {footer.isPlaceholder
                              ? null
                              : i === 0
                              ? getTotalTextFooterColumn(table)
                              : flexRender(
                                  footer.column.columnDef.footer,
                                  footer.getContext()
                                )}
                          </TableCell>
                        ))}
                    </TableRow>
                  ))}
                {!grouping.length > 0 && isSummryFooter && (
                  <TableRow>
                    <TableCell
                      colSpan={table.getAllColumns().length}
                      sx={{ whiteSpace: "nowrap", borderBottomWidth: 0 }}
                    >
                      {renderFooterWithCurrency({
                        table,
                        key: currCalcObj?.colToClaculate,
                        currCol: currCalcObj?.currCol,
                        titles: footerTitles,
                      })}
                    </TableCell>
                  </TableRow>
                )}
              </TableFooter>
            </Table>
          </TableContainer>

          {!top && (
            <>
              <Divider />
              <Box sx={{ p: 2 }}>
                <TablePagination
                  {...{
                    setPageSize: table.setPageSize,
                    setPageIndex: table.setPageIndex,
                    getState: table.getState,
                    getPageCount: table.getPageCount,
                  }}
                />
              </Box>
            </>
          )}
          {/* {showChart && (
            <ChartView
              table={table}
              open={showChart}
              onClose={() => setShowChart(false)}
            />
          )} */}
        </Stack>
      </ScrollX>
    </MainCard>
  );
};

export default React.memo(ReactTable);

const renderCellContent = (isFirstInGroup, unRepeatedCols, cell, content) => {
  const isRepeat = cell?.column?.columnDef?.isRepeat;
  if (!isFirstInGroup) {
    if (isRepeat != undefined) {
      return !isRepeat ? null : renderFlexContent(cell, content);
    }
    // if (unRepeatedCols.length > 0) {
    //   return unRepeatedCols.includes(cell.column.id)
    //     ? null
    //     : renderFlexContent(cell, content);
    // }
    return renderFlexContent(cell, content);
  }
  return renderFlexContent(cell, content);
};

const renderFlexContent = (cell, content) => {
  const type = cell?.column?.columnDef?.type;
  const val = cell.getValue();
  const renderers = {
    date: () => (
      <Tooltip title={formatFullDateTime(val)}>
        <span>{formatDate(val)}</span>
      </Tooltip>
    ),
    rem: () =>textShorter(val, 50),
    img: () => (
      <Box
        component="img"
        src={val || imagePaths.Gallery}
        height={30}
        width={80}
        onError={(e) => {
          e.target.src = imagePaths.Gallery;
        }}
        sx={{
          transition: "all 0.3s ease",
          border: "2px solid transparent",
          boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
          "&:hover": {
            backgroundColor: "#f0f0f0",
            border: "1px solid #6200ea",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
            transform: "scale(2.1)",
            zIndex: 100,
          },
        }}
      />
    ),
    amt: () => formatAmount(val),
    finYear: () => formatFinancialYear(val),
    bool: () =>
      !!val ? (
        <Chip
          label={ynMap[val] || ""}
          variant="light"
          color={val === "Y" ? "success" : val === "N" ? "info" : ""}
          sx={{ borderRadius: 30 }}
        />
      ) : (
        ""
      ),
    qty: () =>
      val === 0 ? "-" : val.toFixed(cell?.row?.original?.noOfDecimal),
    qtyS: () =>
      val === 0 ? "-" : val.toFixed(cell?.row?.original?.noOfDecimalS),
    default: () => content,
  };

  return (renderers[type] || renderers.default)();
};

const getTotalTextFooterColumn = (table) => {
  if (table.getState().pagination.pageIndex === table.getPageCount() - 1) {
    return (
      <>
        <span>Total For Page</span>
        <br />
        <span>Grand Total</span>
      </>
    );
  } else {
    return <span>Total For Page</span>;
  }
};
