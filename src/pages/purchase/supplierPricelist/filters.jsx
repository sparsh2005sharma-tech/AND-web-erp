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
  useGetLineItemsCboQuery,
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
import { localStorageKeys, productClasses } from "@/utilities/constant";
import { formatDayjsDate, getObj } from "@/utilities/utils";
import { PlusCircleOutlined } from "@ant-design/icons";
import pathNames from "@/utilities/pathNames";

const initialState = {
  withItem: "N",
  accountId: null,
  currencyId: null,
  productGroupId: null,
  productId: null,
  itemId: null,
  itemCode: "",
  createBy: "",
  modifyBy: "",
  fCreateDate: "",
  tCreateDate: "",
  fModifyDate: "",
  tModifyDate: "",
  fDactiveDate: "",
  tDactiveDate: "",
};

const apiFetching = {
  acc: false,
  cur: false,
  prdgrp: false,
  prd: false,
  itm: false,
};

const flPrm = { TableName: "SUPPRLISTOPT", DeactiveType: "AL" };

const SupPrListFilters = (props) => {
  const {
    isModal = false,
    isOpen = false,
    onClose = () => {},
    onApply = () => {},
  } = props;
  const [state, setState] = useState(initialState);
  const [fetch, setFetch] = useState(apiFetching);
  const { data: acc, isFetching: accFetch } = useGetAccHeadCboQuery(flPrm, {
    skip: !fetch.acc && !isModal,
  });
  const { data: cur, isFetching: curFetch } = useGetCurrencyCboQuery({...flPrm,TableName:"SUPPRLIST"}, {
    skip: !fetch.cur && !isModal,
  });
  const { data: prdgrp, isFetching: prdgrpFetch } = useGetPrdGrpCboQuery(
    flPrm,
    {
      skip: !fetch.prdgrp && !isModal,
    }
  );
  const { data: prd, isFetching: prdFetch } = useGetProductCboQuery(flPrm, {
    skip: !fetch.prd && !isModal,
  });
  const { data: itm, isFetching: itmFetch } = useGetLineItemsCboQuery({...flPrm,TableName:"SUPPRLIST"}, {
    skip: !fetch.itm && !isModal,
  });

  function handleChange(key, val) {
    console.log("val",val,key)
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
                to={pathNames.CreateOrEditSupPrList}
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
              <Grid size={{ xs: 12 }}>
                <RadioGroup
                  title="With Item"
                  initialValue={state.withItem}
                  options={[
                    { value: "Y", label: "Yes" },
                    { value: "N", label: "No" },
                  ]}
                  onChange={(e) => handleChange("withItem", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  label="Supplier"
                  isLoading={accFetch}
                  placeholder="Select Supplier"
                  data={acc}
                  idKey="accountId"
                  labelKey="accountName"
                  value={state.accountId}
                  onChange={(e) => handleChange("accountId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("acc") })}
                />
              </Grid>

              <Grid
                size={{ xs: 12, sm: 6 }}
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: "center",
                  gap: 2,
                }}
              >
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
                <AutoComplete
                  label="Product"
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  label="Item"
                  placeholder="Select Item"
                  isLoading={itmFetch}
                  value={state.itemId}
                  data={itm}
                  idKey="itemId"
                  labelKey="itemName"
                  onChange={(e) => handleChange("itemId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("itm") })}
                />
              </Grid>
              <Grid
                size={{ xs: 12, sm: 6 }}
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <Input
                  label="Item Code"
                  value={state.itemCode}
                  onChange={({ target: { value } }) =>
                    handleChange("itemCode", value?.toUpperCase())
                  }
                />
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
              <Grid
                size={{ xs: 12, sm: 6 }}
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <Input
                  label="Created By"
                  placeholder="Enter Created By"
                  value={state.createBy}
                  onChange={({ target: { value } }) =>
                    handleChange("createBy", value)
                  }
                />
                <Input
                  label="Modified By"
                  placeholder="Enter Modified By"
                  value={state.modifyBy}
                  onChange={({ target: { value } }) =>
                    handleChange("modifyBy", value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DateRangePicker
                  firstLabel="From Create Date"
                  secondLabel="To Create Date"
                  firstValue={state.fCreateDate}
                  secondValue={state.tCreateDate}
                  firstOnChange={(e) => handleChange("fCreateDate", e)}
                  secondOnChange={(e) => handleChange("tCreateDate", e)}
                  space={2}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DateRangePicker
                  firstLabel="From Deactivation Date"
                  secondLabel="To Deactivation Date"
                  firstValue={state.fDactiveDate}
                  secondValue={state.tDactiveDate}
                  firstOnChange={(e) => handleChange("fDactiveDate", e)}
                  secondOnChange={(e) => handleChange("tDactiveDate", e)}
                  direction={{ xs: "column", sm: "row" }}
                  space={2}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DateRangePicker
                  firstLabel="From Modification Date"
                  secondLabel="To Modification Date"
                  firstValue={state.fModifyDate}
                  secondValue={state.tModifyDate}
                  firstOnChange={(e) => handleChange("fModifyDate", e)}
                  secondOnChange={(e) => handleChange("tModifyDate", e)}
                  direction={{ xs: "column", sm: "row" }}
                  space={2}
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

export default SupPrListFilters;
