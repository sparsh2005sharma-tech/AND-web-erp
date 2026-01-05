/**
 * ApiFilters Component
 * Dynamic filter builder for API queries with multiple filter types.
 * Supports: text, date ranges, integers, autocomplete, and custom radio groups.
 * Generates filter objects compatible with backend API endpoints.
 */

import React, { useState } from "react";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";

import DateRangePicker from "./DateRangePicker";
import RadioGroup from "./RadioGroup";
import DateInput from "./DateInput";
import SimpleBarScroll from "./SimpleBar";
import IntRangePicker from "./IntRangePicker";
import Autocomplete from "./autocomplete";
import AutocompleteWithInt from "./AutocompleteWithInt";
import MainCard from "./MainCard";

import { formatDayjsDate, getObj } from "../utilities/utils";
import { SearchOutlined, DeleteOutlined } from "@ant-design/icons";
import Input from "./input";
import Btn from "./btn";

const ApiFilters = (props) => {
  const {
    options = [],
    onFilter = () => { },
    isModel = false,
    isOpen = false,
    onClose = () => { },
    applyDisable = () => { },
  } = props;

  const initialFilters = options.reduce((acc, option) => {
    if (option.type === "date" || option.type === "intRange") {
      acc[option.fromKey] = option?.initialValue?.fValue ?? "";
      acc[option.toKey] = option?.initialValue?.tValue ?? "";
    } else if (option.type === "multi") {
      acc[option.key] = option?.initialValue ?? "";
    } else {
      acc[option.key] = option?.initialValue ?? "";
    }
    return acc;
  }, {});

  const [filters, setFilters] = useState(initialFilters);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isClearedAll, setIsClearedAll] = useState(false);

  const handleFilterChange = (event, key, type) => {
    let value;
    if (key?.includes("Date")) {
      value = formatDayjsDate(event);
    } else if (type === "multi") {
      if (event && event?.length > 0) {
        setSelectedOptions(event);
        value = event.map((o) => o.name).map((n) => `'${n}'`);
      } else {
        value = "";
        setSelectedOptions([]);
      }
    } else if (type === "cbo") {
      value = event;
    } else {
      value = event.target.value;
    }

    setFilters((prevFilters) => ({
      ...prevFilters,
      [key]: value,
    }));
  };

  const handleClearFilter = (key) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [key]: "",
    }));
  };

  const handleApplyFilter = () => {
    const applied = options.reduce((acc, opt) => {
      if (filters[opt.key] !== "") {
        if (["date", "intRange"].includes(opt.type)) {
          if (filters[opt.fromKey] || filters[opt.toKey]) {
            acc[opt.fromKey] = filters[opt.fromKey];
            acc[opt.toKey] = filters[opt.toKey];
          }
        } else {
          acc[opt.key] = filters[opt.key];
        }
      }
      return acc;
    }, {});

    // dispatch(setAppliedFilters(isClearedAll ? filters : applied));
    // dispatch(
    //   setAppliedFilters({
    //     [isGstr ? gstrPath : location?.pathname]: isClearedAll ? filters : applied,
    //   })
    // );

    onFilter(isClearedAll ? filters : applied);
    onClose();
  };

  const handleClearAll = () => {
    const clearedFilters = options.reduce((acc, option) => {
      if (option.type === "date" || option.type === "intRange") {
        acc[option.fromKey] = "";
        acc[option.toKey] = "";
      } else if (option.type === "multi") {
        acc[option.key] = "";
      } else {
        acc[option.key] = "";
      }
      return acc;
    }, {});
    // console.log('cleared', clearedFilters)
    setIsClearedAll(true);
    setFilters(clearedFilters);
  };

  const renderRadioGroups = () => {
    const radioOptions = options.filter(
      (option) =>
        option.type === "radio" &&
        (!searchQuery ||
          option.label.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (radioOptions.length === 0) return null;

    return (
      <Grid container spacing={{ xs: 0, sm: 1 }}>
        {radioOptions.map((option, index) => (
          <Box key={index} mb={1}>
            <RadioGroup
              initialValue={filters[option.key] || option.initialValue}
              options={option?.op || []}
              title={option?.label ?? ""}
              onChange={(value) =>
                handleFilterChange(value, option?.key, option?.type)
              }
            />
          </Box>
        ))}
      </Grid>
    );
  };

  const renderFilterOptions = () => (
    <Grid container spacing={1}>
      {options
        .filter(
          (opt) =>
            !searchQuery ||
            opt.label.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .map((option, i) => (
          <Grid size={{ xs: 12, sm: 6 }} key={i}>
            {option.type === "cbo" && (
              <Box display="flex" alignItems="center">
                <Autocomplete
                  label={option?.label ?? ""}
                  data={option?.data ?? []}
                  idKey={option?.idKey ?? "id"}
                  labelKey={option?.labelKey ?? "name"}
                  value={filters[option?.key]}
                  onChange={(event) =>
                    handleFilterChange(event, option?.key, "cbo")
                  }
                  isExtractValue={option?.isExtractValue ?? false}
                  type={option?.isFinYear ? "finYear" : ""}
                  multiple={option?.multiple ?? false}
                />
              </Box>
            )}
            {option.type === "multi" && (
              <Box display="flex" alignItems="center">
                <AutocompleteWithInt
                  label={option?.label ?? ""}
                  data={option?.data ?? []}
                  idKey={option?.idKey || "name"}
                  labelKey={option?.labelKey || "name"}
                  selectedOptions={selectedOptions}
                  onChange={(val) =>
                    handleFilterChange(val, option?.key, option?.type)
                  }
                />
              </Box>
            )}
            {option.type === "date" && (
              <Box display="flex" alignItems="center">
                <DateRangePicker
                  firstLabel={`From ${option?.label ?? ""}`}
                  secondLabel={`To ${option?.label ?? ""}`}
                  firstValue={filters[option?.fromKey ?? ""]}
                  secondValue={filters[option?.toKey ?? ""]}
                  firstOnChange={(event) =>
                    handleFilterChange(event, option?.fromKey)
                  }
                  secondOnChange={(event) =>
                    handleFilterChange(event, option?.toKey)
                  }
                />
                <IconButton
                  onClick={() => {
                    handleClearFilter(option.fromKey);
                    handleClearFilter(option.toKey);
                  }}
                  edge="end"
                  aria-label="clear"
                  disableRipple
                >
                  <DeleteOutlined style={{ color: "red" }} />
                </IconButton>
              </Box>
            )}
            {option.type === "singleDate" && (
              <Box display="flex" alignItems="center">
                <DateInput
                  label={option?.label ?? ""}
                  value={filters[option?.key]}
                  onChange={(event) => handleFilterChange(event, option?.key)}
                />
                <IconButton
                  onClick={() => {
                    handleClearFilter(option?.key);
                  }}
                  edge="end"
                  aria-label="clear"
                  disableRipple
                >
                  <DeleteOutlined style={{ color: "red" }} />
                </IconButton>
              </Box>
            )}
            {!option.type && (
              <Box display="flex" alignItems="center">
                <Input
                  label={option.label}
                  value={filters[option.key]}
                  onChange={(event) => handleFilterChange(event, option.key)}
                />
                {/* <TextField
                  label={option.label}
                  variant="outlined"
                  value={filters[option.key]}
                  onChange={(event) => handleFilterChange(event, option.key)}
                  fullWidth
                  InputLabelProps={{
                    style: { color: "#7f7d7dc7" },
                  }}
                /> */}
              </Box>
            )}
            {option.type === "intRange" && (
              <Box display="flex" alignItems="center">
                <IntRangePicker
                  firstLabel={`From ${option?.label ?? ""}`}
                  secondLabel={`To ${option?.label ?? ""}`}
                  firstValue={filters[option?.fromKey ?? ""]}
                  secondValue={filters[option?.toKey ?? ""]}
                  firstOnChange={(event) =>
                    handleFilterChange(event, option?.fromKey)
                  }
                  secondOnChange={(event) =>
                    handleFilterChange(event, option?.toKey)
                  }
                />
              </Box>
            )}
          </Grid>
        ))}
    </Grid>
  );

  const Main = () => (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <span>Filter Options</span>
        <TextField
          size="small"
          placeholder="Search filters..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          slotProps={{
            input: {
              startAdornment: <SearchOutlined />,
            },
          }}
        />
      </Box>
      <SimpleBarScroll
        autohide
        sx={{ maxHeight: { xs: "70vh", sm: "80vh" } }}>
        {renderRadioGroups()}
        {renderFilterOptions()}
      </SimpleBarScroll>
      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        gap={{ xs: 0, sm: 2 }}
        sx={{
          fontSize: { xs: "0.75rem", sm: "0.875rem" },
          // height: { xs: 36, sm: "auto" },
        }}
      >
        {isModel && (
          <Btn
            title="Cancel"
            fullWidth={false}
            variant="text"
            onClick={onClose}
          />
        )}
        <Stack
          direction={"row"}
          spacing={2}
          justifyContent={isModel && "flex-end"}
          alignItems={{ xs: "stretch", sm: "center" }}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          <Btn
            title="Clear All"
            fullWidth={false}
            onClick={handleClearAll}
            variant="outlined"
            disabled={getObj(filters).count === 0}
            btnStyle={{
              whiteSpace: "nowrap",
              py: 0,
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
              height: { xs: 36, sm: "auto" },
              minWidth: { xs: "100%", sm: "auto" },
            }}
          />
          <Btn
            title="Apply Filter"
            fullWidth={false}
            onClick={handleApplyFilter}
            disabled={applyDisable(filters)}
            btnStyle={{
              whiteSpace: "nowrap",
              py: 0,
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
              height: { xs: 36, sm: "auto" },
              minWidth: { xs: "100%", sm: "auto" },
            }}
          />
        </Stack>
      </Box>
    </Box>
  );

  return isModel ? (
    <Dialog
  open={isOpen}
  onClose={onClose}
  fullWidth
  maxWidth="xl"   // 🔥 lg → xl
  slotProps={{
    paper: {
      sx: {
        p: 2,
        width: {
          xs: "95%",   // 🔥 thoda bada
          sm: "85%",
          md: "65%",   // 🔥 pehle 58% tha
        },
      },
    },
  }}
>

      {Main()}
    </Dialog>
  ) : (
    <Box sx={{ px: { md: 20 }, mt: 1 }}>
      <MainCard>{Main()}</MainCard>
    </Box>
  );
};

export default React.memo(ApiFilters);
