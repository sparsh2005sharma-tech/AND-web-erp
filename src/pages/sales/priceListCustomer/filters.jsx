import React, { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import {
  useGetCurrencyCboQuery,
  useGetPrdGrpCboQuery,
  useGetProductCboQuery,
} from "@/services/masterServices/productInfo";
import { useGetAccHeadCboQuery } from "@/services/masterServices/accInfoServices";
import {
  AutoComplete,
  Btn,
  DateRangePicker,
  Input,
  MainCard,
  RadioGroup,
  Transitions,
} from "@/common";
import { localStorageKeys } from "@/utilities/constant";
import { formatDayjsDate, getObj } from "@/utilities/utils";
import { PlusCircleOutlined } from "@ant-design/icons";
import pathNames from "@/utilities/pathNames";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";

const initialState = {
  accountId: null,
  currencyId: null,
  productGroupId: null,
  productId: null,
  brandId: null,
  breakOf: "NONE",
  reportType: "AL",
  exportToExcel: true,
  productDescription: true,
  rateInRupees: true,
  type: "ALL",
  byUser: "",
  orderNotReceivedInMonth: 0,
  fEntryDate: "",
  tEntryDate: "",
};

const apiFetching = {
  acc: false,
  cur: false,
  prdgrp: false,
  prd: false,
  brnd: false,
};

const flPrm = { TableName: "CUSTPRLISTOPT", DeactiveType: "AL" };

const CustomerPriceListFilters = (props) => {
  const {
    isModal = false,
    isOpen = false,
    onClose = () => {},
    onApply = () => {},
  } = props;
  const [state, setState] = useState(initialState);
  const [fetch, setFetch] = useState(apiFetching);

  const { data: acc, isFetching: accFetch } = useGetAccHeadCboQuery(
    { ...flPrm, AccountClass: "CR" },
    {
      skip: !fetch.acc && !isModal,
    }
  );
  const { data: cur, isFetching: curFetch } = useGetCurrencyCboQuery(
    { ...flPrm, TableName: "CUSTPRLIST" },
    {
      skip: !fetch.cur && !isModal,
    }
  );
  const { data: prdgrp, isFetching: prdgrpFetch } = useGetPrdGrpCboQuery(
    flPrm,
    {
      skip: !fetch.prdgrp && !isModal,
    }
  );
  const { data: prd, isFetching: prdFetch } = useGetProductCboQuery(flPrm, {
    skip: !fetch.prd && !isModal,
  });

  function handleChange(key, val) {
    let value = val;
    if (key.toUpperCase().includes("DATE")) {
      value = formatDayjsDate(val);
    }
    setState((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function handleFetch(key) {
    setFetch((prev) => ({
      ...prev,
      [key]: true,
    }));
  }

  function handleApply() {
    onApply(getObj(state).obj);
  }

  const Main = () => {
    return (
      <Transitions in>
        <MainCard
          sx={{
            ...(!isModal && { mt: 10 }),
            ...(isModal && { maxHeight: "85vh" }),
          }}
          contentSX={{ p: 1, pt: 0, mb: -2 }}
          title="Filters"
          titleVariant="h5"
          {...(!isModal && {
            secondary: (
              <Button
                LinkComponent={Link}
                to={pathNames.CreateOrEditCustomerPriceList}
                startIcon={<PlusCircleOutlined />}
                onClick={() =>
                  sessionStorage.removeItem(localStorageKeys.edit_mode)
                }
                variant="contained"
                sx={{
                  backgroundColor: "info.main",
                  "&:hover": {
                    backgroundColor: "info.dark",
                    color: "white",
                  },
                }}
              >
                Add New
              </Button>
            ),
          })}
        >
          <Box
            {...(isModal && {
              sx: { flex: 1, overflowY: "auto", p: 1, maxHeight: "60vh" },
            })}
          >
            <Grid container spacing={2} mt={1}>
              {/* Customer Section */}
              <Grid size={{ xs: 12 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <AutoComplete
                      label="Customer"
                      isLoading={accFetch}
                      placeholder="Select Customer"
                      data={acc}
                      idKey="accountId"
                      labelKey="accountName"
                      value={state.accountId}
                      onChange={(e) => handleChange("accountId", e)}
                      {...(!isModal && { onFocus: () => handleFetch("acc") })}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* Product Section */}
              <Grid size={{ xs: 12 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <AutoComplete
                      label="Product Group"
                      isLoading={prdgrpFetch}
                      placeholder="Select Product Group"
                      data={prdgrp}
                      idKey="groupId"
                      labelKey="groupName"
                      value={state.productGroupId}
                      onChange={(e) => handleChange("productGroupId", e)}
                      {...(!isModal && { onFocus: () => handleFetch("prdgrp") })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <AutoComplete
                      label="Product Name"
                      isLoading={prdFetch}
                      placeholder="Select Product"
                      data={prd}
                      idKey="productId"
                      labelKey="productName"
                      value={state.productId}
                      onChange={(e) => handleChange("productId", e)}
                      {...(!isModal && { onFocus: () => handleFetch("prd") })}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* Currency & Brand */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  idKey="currencyId"
                  labelKey="currencyName"
                  label="Currency"
                  placeholder="Select Currency"
                  isLoading={curFetch}
                  data={cur}
                  value={state.currencyId}
                  onChange={(e) => handleChange("currencyId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("cur") })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Brand"
                  placeholder="Select Brand"
                  value={state.brandId}
                  onChange={({ target: { value } }) =>
                    handleChange("brandId", value)
                  }
                />
              </Grid>

              {/* Entry Date */}
              <Grid size={{ xs: 12 }}>
                <DateRangePicker
                  firstLabel="From Entry Date"
                  secondLabel="To Entry Date"
                  firstValue={state.fEntryDate}
                  secondValue={state.tEntryDate}
                  firstOnChange={(e) => handleChange("fEntryDate", e)}
                  secondOnChange={(e) => handleChange("tEntryDate", e)}
                  space={2}
                />
              </Grid>

              {/* Break of */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <RadioGroup
                  title="Break of"
                  initialValue={state.breakOf}
                  options={[
                    { value: "NONE", label: "None" },
                    { value: "BC", label: "Buyer Code" },
                    { value: "COL", label: "Colour" },
                    { value: "OLD", label: "Old Rate" },
                  ]}
                  onChange={(e) => handleChange("breakOf", e.target.value)}
                />
              </Grid>

              {/* Report Type */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <RadioGroup
                  title="Report Type"
                  initialValue={state.reportType}
                  options={[
                    { value: "AL", label: "Alphabetically" },
                    { value: "BC", label: "Buyer Code" },
                    { value: "COL", label: "Colour" },
                    { value: "GRP", label: "Group-wise" },
                  ]}
                  onChange={(e) => handleChange("reportType", e.target.value)}
                />
              </Grid>

              {/* Export Options */}
              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: "flex", gap: 4 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={state.exportToExcel}
                        onChange={(e) =>
                          handleChange("exportToExcel", e.target.checked)
                        }
                      />
                    }
                    label="Export To Excel"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={state.productDescription}
                        onChange={(e) =>
                          handleChange("productDescription", e.target.checked)
                        }
                      />
                    }
                    label="Product Description"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={state.rateInRupees}
                        onChange={(e) =>
                          handleChange("rateInRupees", e.target.checked)
                        }
                      />
                    }
                    label="Rate In Rupees"
                  />
                </Box>
              </Grid>

              {/* Type */}
              <Grid size={{ xs: 12 }}>
                <RadioGroup
                  title="Type"
                  initialValue={state.type}
                  options={[
                    { value: "ALL", label: "All" },
                    { value: "A", label: "Active" },
                    { value: "D", label: "Discontinue" },
                    { value: "I", label: "In-Active" },
                    { value: "NA", label: "Not Approved" },
                  ]}
                  onChange={(e) => handleChange("type", e.target.value)}
                />
              </Grid>

              {/* User & Order Not Received */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="User"
                  placeholder="Enter User"
                  value={state.byUser}
                  onChange={({ target: { value } }) =>
                    handleChange("byUser", value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Order Not Received in Month"
                  type="number"
                  value={state.orderNotReceivedInMonth}
                  onChange={({ target: { value } }) =>
                    handleChange("orderNotReceivedInMonth", value)
                  }
                />
              </Grid>
            </Grid>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              p: 1,
              position: "sticky",
              bottom: 0,
              backgroundColor: "white",
              zIndex: 2,
              borderTop: "1px solid #eee",
            }}
          >
            <Btn
              title="Cancel"
              variant="outlined"
              btnStyle={{
                width: "fit-content",
                display: isModal ? "block" : "none",
              }}
              onClick={onClose}
            />
            <Btn
              title="Apply"
              btnStyle={{ width: "fit-content" }}
              onClick={handleApply}
            />
          </Box>
        </MainCard>
      </Transitions>
    );
  };

  return (
    <>
      {isModal ? (
        <Dialog
          open={isOpen}
          onClose={onClose}
          fullWidth
          maxWidth="md"
          slotProps={{
            paper: {
              sx: {
                backgroundColor: "transparent",
                boxShadow: "none",
              },
            },
          }}
        >
          <DialogContent sx={{ p: 0 }}>{Main()}</DialogContent>
        </Dialog>
      ) : (
        <Container maxWidth={isModal ? "lg" : "md"}>{Main()}</Container>
      )}
    </>
  );
};

export default CustomerPriceListFilters;
