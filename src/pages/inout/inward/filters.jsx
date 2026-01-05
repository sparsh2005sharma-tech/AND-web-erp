import React, { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useGetStoreCboQuery } from "@/services/masterServices/productInfo";
import { useGetAccHeadCboQuery } from "@/services/masterServices/accInfoServices";
import {
  AutoComplete,
  Btn,
  DateRangePicker,
  Input,
  IntRangePicker,
  MainCard,
  RadioGroup,
  Transitions,
} from "@/common";
import { localStorageKeys } from "@/utilities/constant";
import { formatDayjsDate, getObj } from "@/utilities/utils";
import { PlusCircleOutlined } from "@ant-design/icons";
import pathNames from "@/utilities/pathNames";

const initialState = {
  withItem: "NO",
  storeId: null,
  fromStoreId: null,
  documentType: null,
  fromDocumentNo: null,
  toDocumentNo: null,
  fDocumentDate: null,
  tDocumentDate: null,
  accountGroupId: null,
  accountId: null,
  productGroupId: null,
  productId: null,
  itemId: null,
  itemCode: "",
  gateEntryMdocNo: null,
  existsInChallanNo: "",
  existsInDocumentRemark: "",
  createBy: "",
  modifyBy: "",
  fCreateDate: "",
  tCreateDate: "",
  fModifyDate: "",
  tModifyDate: "",
};

const apiFetching = {
  acc: false,
  store: false,
};

const flPrm = { TableName: "GATEENTRY", DeactiveType: "AL" };

const InwardFilters = (props) => {
  const {
    isModal = false,
    isOpen = false,
    onClose = () => {},
    onApply = () => {},
  } = props;
  const xsRange = useMediaQuery("(min-width:500px) and (max-width:765px)");
  const isXs = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [state, setState] = useState(initialState);
  const [fetch, setFetch] = useState(apiFetching);

  const { data: acc, isFetching: accFetch } = useGetAccHeadCboQuery(flPrm, {
    skip: !fetch.acc && !isModal,
  });

  const { data: store, isFetching: storeFetch } = useGetStoreCboQuery(flPrm, {
    skip: !fetch.store && !isModal,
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
            ...(!isModal && { mt: 5 }),
            ...(isModal && { maxHeight: "85vh" }),
          }}
          contentSX={{ p: 1, pt: 0, mb: -2 }}
          title="Filters"
          titleVariant="h5"
          {...(!isModal && {
            secondary: (
              <Button
                LinkComponent={Link}
                to={pathNames.CreateOrEditInward}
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
              <Grid
                container
                size={{ xs: 12 }}
                direction="row"
                alignItems="center"
              >
                <Grid size={{ xs: xsRange ? 5 : 12, sm: 8 }}>
                  <RadioGroup
                    title="With Item"
                    initialValue={state.withItem}
                    options={[
                      { value: "YES", label: "Yes" },
                      { value: "NO", label: "No" },
                    ]}
                    onChange={(e) => handleChange("withItem", e.target.value)}
                  />
                </Grid>
                <Grid
                  size={{ xs: xsRange ? 7 : 12, sm: 4 }}
                  {...(xsRange && { mt: 1 })}
                >
                  <AutoComplete
                    label="Type"
                    data={[
                      { id: "FU", name: "From Unit" },
                      { id: "OT", name: "Others" },
                    ]}
                    value={state.documentType}
                    onChange={(e) => handleChange("documentType", e)}
                  />
                </Grid>
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Unit"
                  idKey="storeId"
                  labelKey="storeName"
                  isLoading={storeFetch}
                  data={store ?? []}
                  value={state.storeId}
                  onChange={(e) => handleChange("storeId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("store") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="From Unit"
                  idKey="storeId"
                  labelKey="storeName"
                  isLoading={storeFetch}
                  data={store ?? []}
                  value={state.fromStoreId}
                  onChange={(e) => handleChange("fromStoreId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("store") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Party Group"
                  // isLoading={accGrpFetch}
                  // data={accGrp ?? []}
                  value={state.accountGroupId}
                  onChange={(e) => handleChange("accountGroupId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("accGrp") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Party"
                  idKey="accountId"
                  labelKey="accountName"
                  isLoading={accFetch}
                  data={acc ?? []}
                  value={state.accountId}
                  onChange={(e) => handleChange("accountId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("acc") })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <IntRangePicker
                  firstLabel="From Doc No"
                  secondLabel="To Doc No"
                  firstValue={state.fromDocumentNo}
                  secondValue={state.toDocumentNo}
                  firstOnChange={(e) =>
                    handleChange("fromDocumentNo", e.target.value)
                  }
                  secondOnChange={(e) =>
                    handleChange("toDocumentNo", e.target.value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DateRangePicker
                  firstLabel="From Doc Date"
                  secondLabel="To Doc Date"
                  firstValue={state.fDocumentDate}
                  secondValue={state.tDocumentDate}
                  firstOnChange={(e) => handleChange("fDocumentDate", e)}
                  secondOnChange={(e) => handleChange("tDocumentDate", e)}
                  space={2}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Product Group"
                  // isLoading={accFetch}
                  // data={acc ?? []}
                  value={state.productGroupId}
                  onChange={(e) => handleChange("productGroupId", e)}
                  // {...(!isModal && { onFocus: () => handleFetch("acc") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Product"
                  idKey="productId"
                  labelKey="productName"
                  // isLoading={accFetch}
                  // data={acc ?? []}
                  value={state.productId}
                  onChange={(e) => handleChange("productId", e)}
                  // {...(!isModal && { onFocus: () => handleFetch("acc") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Product Item"
                  idKey="itemId"
                  labelKey="itemName"
                  // isLoading={accFetch}
                  // data={acc ?? []}
                  value={state.itemId}
                  onChange={(e) => handleChange("itemId", e)}
                  // {...(!isModal && { onFocus: () => handleFetch("acc") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <Input
                  label="Item Code"
                  value={state.itemCode}
                  onChange={(e) => handleChange("itemCode", e.target.value)}
                />
              </Grid>
              <Grid container size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <AutoComplete
                    label="Gate Entry No"
                    // isLoading={accFetch}
                    // data={acc ?? []}
                    value={state.gateEntryMdocNo}
                    onChange={(e) => handleChange("gateEntryMdocNo", e)}
                    // {...(!isModal && { onFocus: () => handleFetch("acc") })}
                  />
                </Grid>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <Input
                    label="Exist in Challan No"
                    value={state.existsInChallanNo}
                    onChange={(e) =>
                      handleChange("existsInChallanNo", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <Input
                    label="Created By"
                    placeholder="Enter Created By"
                    value={state.createBy}
                    onChange={({ target: { value } }) =>
                      handleChange("createBy", value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <Input
                    label="Modified By"
                    placeholder="Enter Modified By"
                    value={state.modifyBy}
                    onChange={({ target: { value } }) =>
                      handleChange("modifyBy", value)
                    }
                  />
                </Grid>
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                <Input
                  multiline
                  rows={isXs ? 3.85 : 4.3}
                  label="Exist in Doc Remark"
                  value={state.existsInDocumentRemark}
                  onChange={(e) =>
                    handleChange("existsInDocumentRemark", e.target.value)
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
                  firstLabel="From Modification Date"
                  secondLabel="To Modification Date"
                  firstValue={state.fModifyDate}
                  secondValue={state.tModifyDate}
                  firstOnChange={(e) => handleChange("fModifyDate", e)}
                  secondOnChange={(e) => handleChange("tModifyDate", e)}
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
              mt: 1,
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
        <Container maxWidth={false} sx={{ maxWidth: "1100px" }}>
          {Main()}
        </Container>
      )}
    </>
  );
};

export default InwardFilters;
