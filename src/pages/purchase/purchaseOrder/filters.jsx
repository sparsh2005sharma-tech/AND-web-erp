import React, { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import {
  useGetCurrencyCboQuery,
  useGetPrdGrpCboQuery,
  useGetProductCboQuery,
  useGetLineItemsCboQuery,
  useGetStoreCboQuery,
} from "@/services/masterServices/productInfo";
import {
  useGetAccGrpCboQuery,
  useGetAccHeadCboQuery,
} from "@/services/masterServices/accInfoServices";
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
import { localStorageKeys, productClasses } from "@/utilities/constant";
import { formatDayjsDate, getObj } from "@/utilities/utils";
import { PlusCircleOutlined } from "@ant-design/icons";
import pathNames from "@/utilities/pathNames";
import { orderType } from ".";

const initialState = {
  withItem: "N",
  orderType: null,
  fromDocumentNo: null,
  toDocumentNo: null,
  fDocumentDate: null,
  tDocumentDate: null,
  accountGroupId: null,
  accountId: null,
  currencyId: "",
  currencyType: "",
  deliveryStoreId: "",
  fDeliveryDate: "",
  tDeliveryDate: "",
  approvedOrder: "",
  approvedBy: "",
  fApprovedDate: "",
  tApprovedDate: "",
  orderBy: "",
  productGroupId: "",
  productId: "",
  itemId: "",
  itemCode: "",
  createBy: "",
  modifyBy: "",
  fCreateDate: "",
  tCreateDate: "",
  fModifyDate: "",
  tModifyDate: "",
};

const apiFetching = {
  acc: false,
  accGrp: false,
  prdGrp: false,
  prd: false,
  itm: false,
  cur: false,
  store: false,
};

const flPrm = { TableName:"PURCHASEORDEROPT",DeactiveType: "AL" };

const POFilters = (props) => {
  const {
    isModal = false,
    isOpen = false,
    onClose = () => {},
    onApply = () => {},
  } = props;
  const xsRange = useMediaQuery("(min-width:500px) and (max-width:765px)");
  const [state, setState] = useState(initialState);
  const [fetch, setFetch] = useState(apiFetching);

  const { data: acc, isFetching: accFetch } = useGetAccHeadCboQuery(flPrm, {
    skip: !fetch.acc && !isModal,
  });

  const { data: accGrp, isFetching: accGrpFetch } = useGetAccGrpCboQuery(
    flPrm,
    {
      skip: !fetch.accGrp && !isModal,
    }
  );

  const { data: prdGrp, isFetching: prdGrpFetch } = useGetPrdGrpCboQuery(
    flPrm,
    {
      skip: !fetch.prdGrp && !isModal,
    }
  );

  const { data: prd, isFetching: prdFetch } = useGetProductCboQuery(flPrm, {
    skip: !fetch.prd && !isModal,
  });

  const { data: itm, isFetching: itmFetch } = useGetLineItemsCboQuery({...flPrm,TableName:""}, {
    skip: !fetch.itm && !isModal,
  });

  const { data: cur, isFetching: curFetch } = useGetCurrencyCboQuery(flPrm, {
    skip: !fetch.cur && !isModal,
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
                to={pathNames.CreateOrEditPurchaseOrder}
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
                      { value: "Y", label: "Yes" },
                      { value: "N", label: "No" },
                    ]}
                    onChange={(e) => handleChange("withItem", e.target.value)}
                  />
                </Grid>
                <Grid
                  size={{ xs: xsRange ? 7 : 12, sm: 4 }}
                  {...(xsRange && { mt: 1 })}
                >
                  <AutoComplete
                    label="Order Type"
                    placeholder="Select Order Type"
                    data={Object.entries(orderType).map(([id, name]) => ({
                      id,
                      name,
                    }))}
                    value={state.orderType}
                    onChange={(e) => handleChange("orderType", e)}
                  />
                </Grid>
              </Grid>
              {/* <Grid size={{ xs: 12 }}>
                <AutoComplete
                  label="Order Type"
                  placeholder="Select Order Type"
                  data={Object.entries(orderType).map(([id, name]) => ({
                    id,
                    name,
                  }))}
                  value={state.orderType}
                  onChange={(e) => handleChange("orderType", e)}
                />
              </Grid> */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <IntRangePicker
                  firstLabel="From Doc No"
                  secondLabel="To Doc No"
                  firstValue={state.fromDocumentNo}
                  secondValue={state.toDocumentNo}
                   firstOnChange={(e) => handleChange("fromDocumentNo", e.target.value)}
                  secondOnChange={(e) => handleChange("toDocumentNo", e.target.value)}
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
                  label="Account Group"
                  placeholder="Select Account Group"
                  idKey="groupId"
                  labelKey="groupName"
                  isLoading={accGrpFetch}
                  data={accGrp ?? []}
                  value={state.accountGroupId}
                  onChange={(e) => handleChange("accountGroupId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("accGrp") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                <AutoComplete
                  label="Account"
                  placeholder="Select Account"
                  idKey="accountId"
                  labelKey="accountName"
                  isLoading={accFetch}
                  data={acc ?? []}
                  value={state.accountId}
                  onChange={(e) => handleChange("accountId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("acc") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Currency"
                  placeholder="Select Currency"
                   idKey="currencyId"
                  labelKey="currencyName"
                  isLoading={curFetch}
                  data={cur ?? []}
                  value={state.currencyId}
                  onChange={(e) => handleChange("currencyId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("cur") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Currency Type"
                  placeholder="Select Currency Type"
                  data={[{id:"IN",name:"Indian"},{id:"IM",name:"Import"}]}
                  value={state.currencyType}
                  onChange={(e) => handleChange("currencyType", e)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Delivery Store"
                  placeholder="Select Delivery Store"
                   idKey="storeId"
                  labelKey="storeName"
                  isLoading={storeFetch}
                  data={store ?? []}
                  value={state.deliveryStoreId}
                  onChange={(e) => handleChange("deliveryStoreId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("store") })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DateRangePicker
                  firstLabel="From Del. Date"
                  secondLabel="To Del. Date"
                  firstValue={state.fDeliveryDate}
                  secondValue={state.tDeliveryDate}
                  firstOnChange={(e) => handleChange("fDeliveryDate", e)}
                  secondOnChange={(e) => handleChange("tDeliveryDate", e)}
                  space={2}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Approved Order"
                  placeholder="Select Approved Order"
                  idKey="name"
                  data={[{name:"Yes"},{name:"No"}]}
                  value={state.approvedOrder}
                  onChange={(e) => handleChange("approvedOrder", e)}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <Input
                  label="Approved By"
                  value={state.approvedBy}
                  onChange={(e) => handleChange("approvedBy", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DateRangePicker
                  firstLabel="From Approved Date"
                  secondLabel="To Approved Date"
                  firstValue={state.fApprovedDate}
                  secondValue={state.tApprovedDate}
                  firstOnChange={(e) => handleChange("fApprovedDate", e)}
                  secondOnChange={(e) => handleChange("tApprovedDate", e)}
                  space={2}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <Input
                  label="Order By"
                  value={state.orderBy}
                  onChange={(e) => handleChange("orderBy", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Product Group"
                  placeholder="Select Product Group"
                   idKey="groupId"
                  labelKey="groupName"
                  isLoading={prdGrpFetch}
                  data={prdGrp ?? []}
                  value={state.productGroupId}
                  onChange={(e) => handleChange("productGroupId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("prdGrp") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <AutoComplete
                  label="Product"
                  placeholder="Select Product"
                   idKey="productId"
                  labelKey="productName"
                  isLoading={prdFetch}
                  data={prd ?? []}
                  value={state.productId}
                  onChange={(e) => handleChange("productId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("prd") })}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 3 }}>
                <Input
                  label="Product Item Code"
                  value={state.itemCode}
                  onChange={(e) => handleChange("itemCode", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  label="Product Item"
                   idKey="itemId"
                  labelKey="itemName"
                  placeholder={itmFetch}
                  data={itm ?? []}
                  value={state.itemId}
                  onChange={(e) => handleChange("itemId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("itm") })}
                />
              </Grid>
              <Grid
                size={{ xs: 12, sm: 6 }}
                sx={{
                  display: "flex",
                  flexDirection: { xs: xsRange ? "row" : "column", sm: "row" },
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

export default POFilters;
