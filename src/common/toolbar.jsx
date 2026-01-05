/**
 * Toolbar Component
 * Comprehensive table toolbar with multiple action buttons and utilities.
 * Features: search, filter toggle, column visibility, grouping, XLSX export, add button.
 * Badge indicators for active filters and responsive layout.
 * Customizable actions with flexible button configurations.
 */

import React from "react";
import { useTheme } from "@mui/material/styles";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import Grid from "@mui/material/Grid";
import Badge from "@mui/material/Badge";
import useMediaQuery from "@mui/material/useMediaQuery";
import Button from "@mui/material/Button";
import FilterOutlined from "@ant-design/icons/FilterOutlined";
import PlusOutlined from "@ant-design/icons/PlusOutlined";
import XLSXExport from "./XLSXExport";
import DebouncedInput from "./DebouncedInput";
import ColumnVisibility from "./ColumnVisibility";
import GroupingOptions from "./GroupingOptions";
import { useSelector } from "react-redux";
// import ExportPDF from "./ExportPDF";

const Toolbar = (props) => {
  const {
    globalFilter = "",
    onGlobalFilterChange = () => {},
    onCreate = () => {},
    onExport = () => {},
    onFilterClick = () => {},
    placeholder = "",
    isCreateVisible = true,
    isFilterVisible = true,
    isExcelVisible=true,
    isPdfVisible=true,
    redioInitialValue = "",
    isColVisDropDown=true,
    getVisibleLeafColumns = [],
    getIsAllColumnsVisible = true,
    getToggleAllColumnsVisibilityHandler = () => {},
    getAllColumns = [],
    onGroupingChange,
    groupingColumns = [],
    generatePDF = () => {},
    chartBtnProps = {},
    sx = {},
  } = props;

  const theme = useTheme();
  const { filterCount = 0 } = useSelector((state) => state.common);
  const isMobile = useMediaQuery("(max-width:600px)");
  return (
    <Grid
      container
      spacing={2}
      justifyContent="space-between"
      direction={isMobile ? "column" : "row"}
      sx={{ px: 2, py: 1, ...sx }}
    >
      <Grid size={{xs:12,sm:6,md:8,lg:9}}  p={-20}>
        <DebouncedInput
          value={globalFilter ?? ""}
          onFilterChange={onGlobalFilterChange}
          placeholder={placeholder}
        />
      </Grid>
      <Grid size={{xs:12,sm:6,md:4,lg:3}}>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          justifyContent="flex-end"
          sx={{ width: "100%" }}
        >
          {chartBtnProps?.grouping?.length > 0 && (
            <Button
              variant="text"
              onClick={() =>
                chartBtnProps.state.setShowChart(!chartBtnProps.state.showChart)
              }
              sx={{
                p:0,
                whiteSpace:"nowrap",
                "&:hover": {
                  background: "inherit",
                },
              }}
            >
              Show Chart
            </Button>
          )}
          <Stack
            direction={isMobile ? "column" : "row"}
            spacing={1}
            alignItems="center"
          >
            {groupingColumns?.length !== 0 && (
              <GroupingOptions
                groupingColumns={groupingColumns}
                onGroupingChange={(selectedGrouping) => {
                  onGroupingChange(selectedGrouping);
                }}
                getAllColumns={getAllColumns}
              />
            )}

            {isColVisDropDown && <ColumnVisibility
              getVisibleLeafColumns={getVisibleLeafColumns}
              getIsAllColumnsVisible={getIsAllColumnsVisible}
              getToggleAllColumnsVisibilityHandler={
                getToggleAllColumnsVisibilityHandler
              }
              getAllColumns={getAllColumns}
            />}
          </Stack>
          {isCreateVisible && (
            <Tooltip title="Create">
              <IconButton onClick={onCreate} color="inherit" disableRipple>
                <PlusOutlined
                  style={{
                    fontSize: "24px",
                    color: theme.palette.text.secondary,
                    marginTop: 4,
                    marginLeft: 4,
                  }}
                />
              </IconButton>
            </Tooltip>
          )}
         {isExcelVisible && ( <XLSXExport onClick={onExport} />)}
          {/* {isPdfVisible && (<ExportPDF generatePDF={generatePDF} />)} */}
          {isFilterVisible && (
            <Tooltip title="Filter">
              <IconButton onClick={onFilterClick} color="inherit" disableRipple>
                <Badge
                  badgeContent={filterCount}
                  color="info"
                  invisible={filterCount === 0}
                  overlap="circular"
                >
                  <FilterOutlined
                    style={{
                      fontSize: "24px",
                      color: theme.palette.text.secondary,
                      // marginTop: 4,
                      // marginRight: 4,
                      // marginLeft: 4,
                    }}
                  />
                </Badge>
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Grid>
    </Grid>
  );
};

export default Toolbar;
