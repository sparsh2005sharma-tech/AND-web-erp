import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Box,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  DeleteOutlineOutlined,
} from "@mui/icons-material";
import {
  AutoComplete,
  Btn,
  Input,
  MainCard,
  SimpleBarScroll,
  Title,
  Transitions,
} from "@/common";
import {
  useGetCurrencyCboQuery,
  useGetProductCboQuery,
} from "@/services/masterServices/productInfo";
import { useGetAccHeadCboQuery } from "@/services/masterServices/accInfoServices";
import { localStorageKeys, GlobalStyles } from "@/utilities/constant";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import {
  formatAmount,
  getObj,
  parseError,
  safeNumFormat,
} from "@/utilities/utils";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { CustomerPriceListCreateSchema } from "@/utilities/validation";
import {
  useCreateCustomerPriceListMutation,
  useLazyGetCustomerPriceListByIdQuery,
  useUpdateCustomerPriceListMutation,
} from "@/services/salesServices";
import pathNames from "@/utilities/pathNames";

const initialState = {
  accountId: null,
  accountAddress: "",
  currencyId: null,
  copyFromId: null,
  documentRemark: "",
  leaflet: "",
  salQty: "",
  bqlQty: "",
  mrp: "",
  newProd: {},
  prods: [],
  expndProds: new Set(),
  openItemModel: null,
};

const CreateOrEditCustomerPriceList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [CreateCustomerPriceList] = useCreateCustomerPriceListMutation();
  const [UpdateCustomerPriceList] = useUpdateCustomerPriceListMutation();
  const [getCustomerItems] = useLazyGetCustomerPriceListByIdQuery();
  const { mode = "create", data: prcLstData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";
  const [state, setState] = useState(initialState);
  const [expanded, setExpanded] = useState({
    panel1: true,
    panel2: false,
    panel3: true,
  });

  const { data } = useGetProductCboQuery({ DeactiveType: "NO" });
  
  const { data: cus, isFetching: cusFetching } = useGetAccHeadCboQuery(
    {
      DeactiveType: "NO",
      TableName: "CUSTPRLISTA",
      MdocNo: isEdit ? prcLstData?.mdocNo ?? 0 : 0,
      AccountClass: "CR",
    }
  );

  const { data: cur, isFetching: curFetching } = useGetCurrencyCboQuery(
    { DeactiveType: "NO" }
  );

  const { data: copyFrom, isFetching: copyFromFetching } = useGetAccHeadCboQuery(
    {
      DeactiveType: "NO",
      TableName: "CUSTPRLISTA",
      AccountClass: "CR",
    }
  );

  const getPrd = useCallback(async () => {
    try {
      return await getCustomerItems(prcLstData?.mdocNo).unwrap();
    } catch (err) {
      dispatch(
        showToast({
          message: err?.data?.message ?? err?.message ?? "something went wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    }
  }, [prcLstData?.mdocNo]);

  useEffect(() => {
    if (isEdit && prcLstData && getObj(prcLstData).count > 0) {
      const loadData = async () => {
        const cust = cus?.find((c) => c.accountId === prcLstData.accountId);
        const curr = cur?.find((c) => c.currencyId === prcLstData.currencyId);
        const prds = await getPrd();

        setState((prev) => ({
          ...prev,
          accountId: prcLstData.accountId ?? "",
          accountAddress: cust?.accountAddress ?? "",
          currencyId: prcLstData.currencyId ?? "",
          documentRemark: prcLstData.documentRemark ?? "",
          prods: Object.values(
            prds?.customerPrListItem?.reduce((acc, item) => {
              if (!acc[item.productId]) {
                acc[item.productId] = {
                  productId: item?.productId,
                  productName: item?.productName,
                  items: [],
                };
              }

              acc[item.productId].items.push({
                ...item,
              });

              return acc;
            }, {}) ?? []
          ),
        }));
      };
      loadData();
    }
  }, [prcLstData?.mdocNo, cus, cur]);

  const handlePanels = (panel) => (_, isExpanded) => {
    setExpanded((prev) => ({
      ...prev,
      [panel]: isExpanded,
    }));
  };

  const handleAddProduct = () => {
    if (getObj(state.newProd).count === 0) return;

    const isDuplicate = state.prods.some(
      (p) => p.productId === state.newProd?.productId
    );
    if (isDuplicate) {
      dispatch(
        showToast({
          message: "Product is already added",
          alert: { variant: "filled", color: "error" },
        })
      );
      return;
    }

    setState((prev) => ({
      ...prev,
      prods: [...prev.prods, prev.newProd],
      expndProds: new Set([
        ...(prev.expndProds || []),
        prev.newProd?.productId,
      ]),
      newProd: {},
    }));
  };

  const handleDeleteProduct = (id) => {
    setState((prev) => {
      const newSet = new Set(prev.expndProds);
      newSet.delete(id);
      return {
        ...prev,
        prods: prev.prods.filter((p) => p.productId !== id),
        expndProds: newSet,
      };
    });
  };

  const handleChange = (key, val) => {
    let ud = {
      ...state,
      [key]: val,
    };
    if (key === "accountId") {
      ud.accountId = val?.accountId;
      ud.accountAddress = val?.accountAddress;
    } else if (key === "currencyId") {
      ud.currencyId = val?.currencyId;
    } else if (key === "copyFromId") {
      ud.copyFromId = val?.accountId;
    }
    setState(ud);
  };

  const handleProductToggle = (productId) => {
    const newSet = new Set(state.expndProds);
    if (newSet.has(productId)) {
      newSet.delete(productId);
    } else {
      newSet.add(productId);
    }
    handleChange("expndProds", newSet);
  };

  const onDeleteItem = useCallback((itemId, prdId) => {
    setState((prev) => ({
      ...prev,
      prods: prev.prods.map((p) =>
        p.productId === prdId
          ? {
              ...p,
              items: p.items.filter((item) => item.tempId !== itemId),
            }
          : p
      ),
    }));
  }, []);

  const handleCreate = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const { accountId, currencyId, documentRemark, prods } = state;
    try {
      await CustomerPriceListCreateSchema.validate(state, { abortEarly: false });
      let serialNo = 1;
      const customerPriceListItemJson = prods.flatMap((prd) =>
        prd.items.map((itm) => ({
          ...itm,
          fsNo: serialNo++,
        }))
      );
      let payload = {
        accountId,
        currencyId,
        documentRemark,
        customerPriceListItemJson,
        updateId: 1,
      };
      if (!isEdit) {
        await CreateCustomerPriceList(payload).unwrap();
      } else {
        payload.mdocNo = prcLstData?.mdocNo;
        payload.updateId = prcLstData?.updateId + 1;
        await UpdateCustomerPriceList(payload).unwrap();
      }
      dispatch(
        showToast({
          message: `Price List ${isEdit ? "Updated" : "Created"} Successfully!`,
        })
      );
      navigate(pathNames.CustomerPriceList);
    } catch (err) {
      const errObj = parseError(err);
      setState({
        ...state,
        erros: errObj,
      });
      if (getObj(errObj)?.count === 0) {
        dispatch(
          showToast({
            message:
              err?.data?.message ?? err?.message ?? "Something Went Wrong",
            alert: { variant: "filled", color: "error" },
          })
        );
      }
    } finally {
      dispatch(setLoader(false));
    }
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      maxWidth="100%"
      sx={GlobalStyles.grid}
    >
      <Grid size={{ xs: 12, sm: 12, md: 10 }}>
        <Transitions in>
          <MainCard>
            <Accordion
              expanded={expanded.panel1}
              onChange={handlePanels("panel1")}
              sx={{ backgroundColor: "white", border: "1px solid #e0e0e0" }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel1-content"
                id="panel1-header"
              >
                <Title
                  title="Customer Details"
                  titleStyle={{ color: "black" }}
                />
              </AccordionSummary>
              <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <AutoComplete
                      returnObj
                      label="Customer Name"
                      idKey="accountId"
                      labelKey="accountName"
                      data={cus}
                      value={state.accountId}
                      isLoading={cusFetching}
                      onChange={(e) => handleChange("accountId", e)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <AutoComplete
                      returnObj
                      label="Copy From"
                      idKey="accountId"
                      labelKey="accountName"
                      data={copyFrom}
                      value={state.copyFromId}
                      isLoading={copyFromFetching}
                      onChange={(e) => handleChange("copyFromId", e)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Input
                      label="Address"
                      multiline
                      rows={3}
                      value={state.accountAddress}
                      disabled
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <AutoComplete
                      returnObj
                      label="Currency"
                      idKey="currencyId"
                      labelKey="currencyName"
                      data={cur}
                      value={state.currencyId}
                      isLoading={curFetching}
                      onChange={(e) => handleChange("currencyId", e)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Input
                      label="General Terms"
                      multiline
                      rows={3}
                      value={state.documentRemark}
                      onChange={(e) =>
                        handleChange("documentRemark", e.target.value)
                      }
                    />
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* Product Details Section */}
            <Accordion
              expanded={expanded.panel2}
              onChange={handlePanels("panel2")}
              sx={{ mt: 2, backgroundColor: "white", border: "1px solid #e0e0e0" }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel2-content"
                id="panel2-header"
              >
                <Title title="Product Details" titleStyle={{ color: "black" }} />
              </AccordionSummary>
              <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Input
                      label="Leaflet"
                      value={state.leaflet}
                      onChange={(e) => handleChange("leaflet", e.target.value)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Input
                      label="Sal Qty"
                      type="number"
                      value={state.salQty}
                      onChange={(e) => handleChange("salQty", e.target.value)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Input
                      label="Bql Qty"
                      type="number"
                      value={state.bqlQty}
                      onChange={(e) => handleChange("bqlQty", e.target.value)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Input
                      label="MRP"
                      type="number"
                      value={state.mrp}
                      onChange={(e) => handleChange("mrp", e.target.value)}
                    />
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* Product Items Section */}
            <Accordion
              expanded={expanded.panel3}
              onChange={handlePanels("panel3")}
              sx={{ mt: 2, backgroundColor: "white", border: "1px solid #e0e0e0" }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel3-content"
                id="panel3-header"
              >
                <Title title="Product Items" titleStyle={{ color: "black" }} />
              </AccordionSummary>
              <AccordionDetails sx={{ padding: 3 }}>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <AutoComplete
                      returnObj
                      label="Product"
                      idKey="productId"
                      labelKey="productName"
                      data={data}
                      value={state.newProd}
                      onChange={(e) => handleChange("newProd", e)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Btn
                      title="Add Product"
                      onClick={handleAddProduct}
                      btnStyle={{ mt: 1 }}
                    />
                  </Grid>
                </Grid>

                <TableContainer component={SimpleBarScroll}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                        <TableCell>Product Name</TableCell>
                        <TableCell>UOM</TableCell>
                        <TableCell>Currency</TableCell>
                        <TableCell>Ex Rate</TableCell>
                        <TableCell>FOB</TableCell>
                        <TableCell>Cr (Sea)</TableCell>
                        <TableCell>Cr (Air)</TableCell>
                        <TableCell>Buy Cd</TableCell>
                        <TableCell>Uld Ht</TableCell>
                        <TableCell>Instruction</TableCell>
                        <TableCell>Remark</TableCell>
                        <TableCell>Brand Name</TableCell>
                        <TableCell>Party Desc</TableCell>
                        <TableCell align="center">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {state.prods.map((prod, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{prod.productName}</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell align="center">
                            <Tooltip title="Delete">
                              <IconButton
                                onClick={() =>
                                  handleDeleteProduct(prod.productId)
                                }
                                color="error"
                                size="small"
                              >
                                <DeleteOutlined />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </AccordionDetails>
            </Accordion>

            {/* Action Buttons */}
            <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: "flex-end" }}>
              <Btn
                title="Cancel"
                variant="outlined"
                onClick={() => navigate(pathNames.CustomerPriceList)}
              />
              <Btn
                title={isEdit ? "Update" : "Create"}
                onClick={handleCreate}
              />
            </Stack>
          </MainCard>
        </Transitions>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditCustomerPriceList;
