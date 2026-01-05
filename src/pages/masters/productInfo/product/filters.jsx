import React, { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import {
  useGetStoreCboQuery,
  useGetColorCboQuery,
  useGetSizeCboQuery,
  useGetPrdGrpCboQuery,
  useGetGstCmdtCboQuery,
  useGetProductCboQuery,
} from "@/services/masterServices/productInfo";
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
  reportType: "PD",
  storeId: null,
  productGroupId: null,
  productId: null,
  productAlia: "",
  itemCode: "",
  productClass: "",
  colourId: null,
  sizeId: null,
  commodityId: null,
  productDescriptionEnglish: "",
  productRemark: "",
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
  store: false,
  color: false,
  size: false,
  grp: false,
  cmdt: false,
  prd: false,
};
const ProductFilters = (props) => {
  const {
    isModal = false,
    isOpen = false,
    onClose = () => {},
    onApply = () => {},
  } = props;
  const [state, setState] = useState(initialState);
  const [fetch, setFetch] = useState(apiFetching);
  const { data: store, isFetching: storeFetch } = useGetStoreCboQuery(
    { DeactiveType: "NO", TableName: "PRODUCT" },
    { skip: !fetch.store && !isModal }
  );
  const { data: color, isFetching: colorFetch } = useGetColorCboQuery(
    { DeactiveType: "NO", TableName: "ITEMMASTER" },
    { skip: !fetch.color && !isModal }
  );
  const { data: size, isFetching: sizeFetch } = useGetSizeCboQuery(
    { DeactiveType: "NO", TableName: "ITEMMASTER" },
    {
      skip: !fetch.size && !isModal,
    }
  );
  const { data: grp, isFetching: grpFetch } = useGetPrdGrpCboQuery(
    { DeactiveType: "NO", TableName: "ITEMMASTER" },
    {
      skip: !fetch.grp && !isModal,
    }
  );
  const { data: cmdt, isFetching: cmdtFetch } = useGetGstCmdtCboQuery(
    undefined,
    { skip: !fetch.cmdt && !isModal }
  );
  const { data: prd, isFetching: prdFetch } = useGetProductCboQuery(undefined, {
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
          title="Product Filters"
          titleVariant="h5"
          {...(!isModal && {
            secondary: (
              <Button
                LinkComponent={Link}
                to={pathNames.CreateOrEditPrd}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  label="Product Group"
                  isLoading={grpFetch}
                  placeholder="Select Group"
                  data={grp}
                  idKey="groupId"
                  labelKey="groupName"
                  value={state.productGroupId}
                  onChange={(e) => handleChange("productGroupId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("grp") })}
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
                  label="Class"
                  placeholder="Select Class"
                  data={productClasses}
                  value={state.productClass}
                  onChange={(e) => handleChange("productClass", e)}
                />
                <AutoComplete
                  label="Commodity"
                  placeholder="Select Commodity"
                  isLoading={cmdtFetch}
                  data={cmdt}
                  value={state.commodityId}
                  onChange={(e) => handleChange("commodityId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("cmdt") })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  label="Product"
                  placeholder="Select Product"
                  isLoading={prdFetch}
                  value={state.productId}
                  data={prd}
                  idKey="productId"
                  labelKey="productName"
                  onChange={(e) => handleChange("productId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("prd") })}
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
                  label="Alias"
                  placeholder="Enter Alias"
                  value={state.productAlia}
                  onChange={({ target: { value } }) =>
                    handleChange("productAlia", value?.toUpperCase())
                  }
                />
                <Input
                  label="Item Code"
                  placeholder="Enter Code"
                  value={state.itemCode}
                  onChange={({ target: { value } }) =>
                    handleChange("itemCode", value?.toUpperCase())
                  }
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  key="store"
                  label="Store"
                  placeholder="Select Store"
                  isLoading={storeFetch}
                  data={store}
                  value={state.storeId}
                  idKey="storeId"
                  labelKey="storeName"
                  onChange={(e) => handleChange("storeId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("store") })}
                  sx={{ flex: 1.5 }}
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
                  label="Color"
                  placeholder="Select Color"
                  isLoading={colorFetch}
                  value={state.colourId}
                  data={color}
                  onChange={(e) => handleChange("colourId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("color") })}
                />
                <AutoComplete
                  label="Size"
                  placeholder="Select Size"
                  isLoading={sizeFetch}
                  value={state.sizeId}
                  data={size}
                  idKey="sizeId"
                  labelKey="sizeName"
                  onChange={(e) => handleChange("sizeId", e)}
                  {...(!isModal && { onFocus: () => handleFetch("size") })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  maxLength={500}
                  label="Description"
                  placeholder="Enter Description"
                  multiline
                  rows={3}
                  value={state.productDescriptionEnglish}
                  onChange={({ target: { value } }) =>
                    handleChange("productDescriptionEnglish", value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  maxLength={500}
                  label="Remark"
                  placeholder="Enter Remark"
                  multiline
                  rows={3}
                  value={state.productRemark}
                  onChange={({ target: { value } }) =>
                    handleChange("productRemark", value)
                  }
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

export default ProductFilters;
