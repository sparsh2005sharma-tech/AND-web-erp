import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  GlobalStyles,
  Grid,
  IconButton,
  Radio,
  RadioGroup as RadioGrp,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Collapse,
  useMediaQuery,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  SvgIcon,
  Tooltip,
  Box,
} from "@mui/material";
import {
  AddAPhoto,
  Close,
  ExpandMore as ExpandMoreIcon,
  Save as SaveIcon,
  DeleteOutlineOutlined,
  AddOutlined,
} from "@mui/icons-material";
import {
  AutoComplete,
  Btn,
  DateInput,
  Input,
  MainCard,
  RadioGroup,
  SimpleBarScroll,
  Title,
  Transitions,
} from "@/common";
import {
  useGetCurrencyCboQuery,
  useGetProductCboQuery,
  useGetStoreCboQuery,
} from "@/services/masterServices/productInfo";
import { useGetAccHeadCboQuery } from "@/services/masterServices/accInfoServices";
import { localStorageKeys } from "@/utilities/constant";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import {
  formatDayjsDate,
  getObj,
  fixedNoRound,
  parseError,
  isValidDate,
} from "@/utilities/utils";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import {
  poValidationSchema,
  SupPriceListCreateSchema,
} from "@/utilities/validation";
import {
  useCreatePurchaseOrderMutation,
  useCreateSupPriceListMutation,
  useGetLastPurchaseOrderQuery,
  useGetProductsForPOByAccIdQuery,
  useGetPurchaseOrderByIdQuery,
  useLazyGetSupPriceListByIdQuery,
  useUpdatePurchaseOrderMutation,
  useUpdateSupPriceListMutation,
} from "@/services/purchaseServices";
import pathNames from "@/utilities/pathNames";
import QuantityModal, { summarizeRows } from "./quantityModal";
import { orderStatus, orderType } from ".";

const initPrd = {
  productId: null,
  productName: "",
  uomSymbolMain: "",
  uomSymbolSub: "",
  totalQty: 0,
  totalQtys: 0,
  avgRate: 0,
  totalAmount: 0,
  cgstPrct: 0,
  totalCgst: 0,
  sgstPrct: 0,
  totalSgst: 0,
  igstPrct: 0,
  totalIgst: 0,
};

const initialState = {
  documentNo: null,
  documentDate: formatDayjsDate(new Date()),
  lastPoNo: "",
  lastPoDate: "",
  orderType: "",
  party: {},
  currencyId: null,
  currencySymbol: "",
  primaryCurrency: "",
  AstateOfOrigin: "",
  SstateOfOrigin: "",
  store: {},
  deliveryDate: "",
  orderBy: "",
  orderStatus: "O",
  orderStatusDate: formatDayjsDate(new Date()),
  approvedBy: "",
  approvedDate: null,
  documentRemark: "",
  newPrd: {},
  prds: [initPrd],
  isQtyModalOpen: false,
  getAcc: false,
  getStore: false,
  getPrd: false,
  editingIdx: null,
  errors: {},
};

const flPrm = { TableName: "PURCHASEORDER", DeactiveType: "NO" };
const CreateOrEditPurchaseOrder = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isMd = useMediaQuery("(max-width:1130px)");
  const isSm = useMediaQuery("(min-width:765px) and (max-width:1365px)");
  const isRange = useMediaQuery("(min-width:765px) and (max-width:1700px)");
  const [createPO] = useCreatePurchaseOrderMutation();
  const [updatePO] = useUpdatePurchaseOrderMutation();
  const [state, setState] = useState(initialState);
  const [preventReopen, setPreventReopen] = useState(false);
  const {
    user_details: { userName = "" },
    fin_year,
    div,
  } = useSelector((state) => state.auth);
  const { mode = "create", data: poData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";

  const { data: lastPo } = useGetLastPurchaseOrderQuery(
    { ot: state.orderType, dt: state.documentDate },
    {
      skip:
        isEdit ||
        !state.orderType ||
        !isValidDate(state.documentDate) ||
        !state.documentDate,
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: acc, isFetching: accFetch } = useGetAccHeadCboQuery(flPrm, {
    skip: !state.getAcc && !isEdit,
  });
  const { data: store, isFetching: storeFetch } = useGetStoreCboQuery(
    { DeactiveType: "NO" },
    {
      skip: !state.getStore && !isEdit,
    }
  );
  const { data: prdCbo, isFetching: prdFetch } =
    useGetProductsForPOByAccIdQuery(state?.party?.accountId, {
      skip: !state?.party?.accountId || (!state.getPrd && !isEdit),
    });

  const {
    data: po,
    isFetching: poFetching,
    isError: poIsErr,
    error: poErr,
  } = useGetPurchaseOrderByIdQuery(poData?.mdocNo, {
    skip: !isEdit || !poData?.mdocNo,
  });
  const dec = state?.party?.primaryCurrency === "Y" ? 3 : 4;
  useEffect(() => {
    const { documentNo, documentDate } = lastPo || {};
    if (lastPo) {
      setState((prev) => ({
        ...prev,
        documentNo: documentNo + 1,
        lastPoNo: documentNo,
        lastPoDate: documentDate,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastPo, state.orderType]);

  useEffect(() => {
    if (isEdit && poData && getObj(poData).count && po) {
      const pod = po?.purchaseOrder ?? {};
      const poi = po?.purchaseOrderItem ?? {};

      setState((prev) => ({
        ...prev,
        ...pod,
        party: {
          accountId: pod?.accountId,
          accountName: pod?.accountName,
          stateOfOrigin: pod?.stateOfOrigin,
          currencyId: pod?.currencyId,
          currencySymbol: pod?.currencySymbol,
          primaryCurrency: pod?.primaryCurrency,
        },
        store: {
          storeId: pod?.deliveryStoreId,
          storeName: pod?.deliveryStoreName,
          stateOfOrigin: pod?.storeStateOfOrigin,
        },
        prds: summarizeRows(poi, dec),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [po]);

  console.log("state", state);
  function handleChange(key, val) {
    let value = val;
    if (key.toUpperCase().includes("DATE")) {
      value = formatDayjsDate(val);
    }
    const updatedErrors = {
      ...state.errors,
      [key]: "",
    };
    if (key === "orderType" && state.documentNo) {
      updatedErrors.documentNo = "";
    }
    setState({
      ...state,
      [key]: value,
      errors: updatedErrors,
    });
  }

  const openQtyModal = (prdObj = {}, idx = null) => {
    setState((prev) => ({
      ...prev,
      isQtyModalOpen: true,
      editingIdx: idx,
      newPrd: prdObj,
    }));
    setPreventReopen(true);
  };
  console.log("div", state);
  // Close modal and save edited product
  const handleOnClose = (productData) => {
    console.log("dat", productData);
    setState((prev) => {
      const productsCopy = [...prev.prds];

      if (prev.editingIdx !== null) {
        // update existing product row
        productsCopy[prev.editingIdx] = { ...productData };
      } else {
        // check if product already exists by productId
        const existingIndex = productsCopy.findIndex(
          (p) => p.productId === productData.productId
        );
        if (existingIndex !== -1) {
          productsCopy[existingIndex] = { ...productData };
        } else {
          productsCopy.push({ ...productData });
        }
      }

      return {
        ...prev,
        prds: productsCopy,
        isQtyModalOpen: false,
        editingIdx: null,
        newPrd: {}, // reset selected product
      };
    });

    setTimeout(() => {
      setPreventReopen(false);
    }, 400);
  };

  const addRow = (afterIndex = null) => {
    setState((prev) => {
      const copy = [...prev.prds];
      const newRow = { ...initPrd };

      if (afterIndex === null) {
        // append at the end
        copy.push(newRow);
      } else {
        // insert after the specified index
        copy.splice(afterIndex + 1, 0, newRow);
      }

      return {
        ...prev,
        prds: copy,
      };
    });
  };

  const removeRow = (index) => {
    setState((prev) => {
      const copy = [...prev.prds];
      copy.splice(index, 1); // remove the row

      // If no rows left, add a blank row
      if (copy.length === 0) {
        copy.push({ ...initPrd });
      }

      return {
        ...prev,
        prds: copy,
      };
    });
  };

  const handleCreate = async (e) => {
    dispatch(setLoader(true));
    e?.preventDefault();
    const {
      documentNo,
      documentDate,
      orderType,
      party,
      store,
      deliveryDate,
      orderBy,
      orderStatus,
      orderStatusDate,
      approvedBy,
      approvedDate,
      documentRemark,
      prds,
    } = state;
    let counter = 1;
    const items = prds.flatMap((prd) =>
      (prd.items || []).map((item) => ({
        quantityMain: item.qty,
        quantitySub: item.qtys,
        ...(({ selectedItem, qty, qtys, itemName, fetchItem, ...rest }) =>
          rest)(item),
        fsNo: counter++,
      }))
    );
    try {
      await poValidationSchema.validate(
        {
          orderType,
          documentNo,
          documentDate,
          accountId: party?.accountId,
          deliveryDate,
          deliveryStoreId: store?.storeId,
          orderBy: orderBy || userName,
          orderStatus,
          orderStatusDate,
        },
        { abortEarly: false }
      );
      let payload = {
        orderType,
        documentNo,
        documentDate,
        accountId: party?.accountId,
        currencyId: party?.currencyId,
        deliveryStoreId: store?.storeId,
        deliveryDate,
        orderBy: orderBy || userName,
        approvedBy,
        approvedDate,
        orderStatus,
        orderStatusDate,
        documentRemark,
        updateId: 1,
        purchaseOrderItemJson: items,
      };
      if (!isEdit) {
        await createPO(payload).unwrap();
      } else {
        payload.mdocNo = poData?.mdocNo;
        payload.updateId = po?.purchaseOrder?.updateId + 1;
        await updatePO(payload).unwrap();
      }
      dispatch(
        showToast({
          message: `Purchase Order ${
            isEdit ? "Updated" : "Created"
          } Successfully!`,
        })
      );
      navigate(pathNames.PurchaseOrder);
    } catch (err) {
      const errObj = parseError(err);
      console.error("err", err);
      console.error("errObj", errObj);
      setState({
        ...state,
        errors: errObj,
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
      <Grid size={{ xs: 12, sm: 12, md: isMd ? 10 : 8 }}>
        <Transitions in>
          <MainCard>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <AutoComplete
                  required
                  label="Order Type"
                  value={state.orderType}
                  data={Object.entries(orderType).map(([id, name]) => ({
                    id,
                    name,
                  }))}
                  error={state?.errors?.orderType ?? ""}
                  onChange={(e) => handleChange("orderType", e)}
                  sx={{
                    width: {
                      xs: "100%",
                      sm: isSm ? "30%" : isRange ? "25%" : "25%",
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <Input
                  type="number"
                  label="PO No"
                  value={state.documentNo}
                  error={state?.errors?.documentNo ?? ""}
                  onChange={(e) => handleChange("documentNo", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 10 }}>
                <DateInput
                  label="PO Date"
                  value={state.documentDate}
                  onChange={(e) => handleChange("documentDate", e)}
                  error={state?.errors?.documentDate ?? ""}
                  sx={{
                    width: {
                      xs: "100%",
                      sm: isSm ? "30%" : isRange ? "25%" : "20%",
                    },
                    textAlign: "right",
                  }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <Input
                  disabled
                  type="number"
                  label="Last Po No"
                  value={state.lastPoNo}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 10 }}>
                <DateInput
                  disabled
                  label="Last Po Date"
                  value={state.lastPoDate}
                  sx={{
                    width: {
                      xs: "100%",
                      sm: isSm ? "30%" : isRange ? "25%" : "20%",
                    },
                    textAlign: "right",
                  }}
                />
              </Grid>
              <Grid container size={{ xs: 12, sm: 6 }}>
                <Grid size={{ xs: 12 }}>
                  <AutoComplete
                    required
                    returnObj
                    idKey="accountId"
                    labelKey="accountName"
                    label="Party"
                    value={state?.party?.accountId}
                    isLoading={accFetch}
                    data={acc}
                    error={state?.errors?.accountId ?? ""}
                    onChange={(e) => handleChange("party", e)}
                    {...(!isEdit && {
                      onFocus: () => handleChange("getAcc", true),
                    })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Input
                    readOnly
                    label="Currency"
                    value={state?.party?.currencySymbol}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DateInput
                    disablePast
                    label="Delivery Date"
                    value={state.deliveryDate}
                    error={state?.errors?.deliveryDate ?? ""}
                    onChange={(e) => handleChange("deliveryDate", e)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AutoComplete
                    required
                    returnObj
                    idKey="storeId"
                    labelKey="storeName"
                    label="Delivery Store"
                    value={state?.store?.storeId}
                    isLoading={storeFetch}
                    data={store}
                    error={state?.errors?.deliveryStoreId ?? ""}
                    onChange={(e) => handleChange("store", e)}
                    {...(!isEdit && {
                      onFocus: () => handleChange("getStore", true),
                    })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Input
                    label="Order By"
                    value={state.orderBy || userName}
                    error={state?.errors?.orderBy ?? ""}
                    onChange={(e) => handleChange("orderBy", e.target.value)}
                  />
                </Grid>
              </Grid>
              <Grid container size={{ xs: 12, sm: 6 }}>
                <Grid size={{ xs: 12 }}>
                  <Input
                    multiline
                    rows={4.3}
                    label="Remark"
                    value={state.documentRemark}
                    onChange={(e) =>
                      handleChange("documentRemark", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AutoComplete
                    label="Status"
                    value={state?.orderStatus?.trim()}
                    data={Object.entries(orderStatus).map(([id, name]) => ({
                      id,
                      name,
                    }))}
                    error={state?.errors?.orderStatus ?? ""}
                    onChange={(e) => handleChange("orderStatus", e)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DateInput
                    disablePast
                    label="Status Date"
                    value={state.orderStatusDate}
                    error={state?.errors?.orderStatusDate ?? ""}
                    onChange={(e) => handleChange("orderStatusDate", e)}
                  />
                </Grid>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Input
                  label="Approved By"
                  value={state.approvedBy}
                  onChange={(e) => handleChange("approvedBy", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <DateInput
                  disablePast
                  label="Approved Date"
                  value={state.approvedDate}
                  onChange={(e) => handleChange("approvedDate", e)}
                />
              </Grid>
              <Grid container size={{ xs: 12 }} sx={{ overflowX: "auto" }}>
                <TableContainer
                  component={SimpleBarScroll}
                  sx={{
                    width: "100%",
                    overflowX: "auto",
                    maxHeight: 230,
                    pb: 1,
                  }}
                >
                  <Table
                    size="small"
                    sx={{ tableLayout: "auto", width: "max-content" }}
                  >
                    <TableHead>
                      <TableRow
                        sx={{
                          "& > *": { whiteSpace: "nowrap" },
                        }}
                      >
                        <TableCell sx={{ width: 10 }}>Action</TableCell>
                        <TableCell sx={{ width: 350 }}>Product</TableCell>
                        <TableCell>Hsn</TableCell>
                        <TableCell align="right" sx={{ width: 150 }}>
                          Qty
                        </TableCell>
                        <TableCell align="right" sx={{ width: 150 }}>
                          Qty(S)
                        </TableCell>
                        <TableCell align="right">Avg Rate</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        {state?.party?.stateOfOrigin &&
                          state?.store?.stateOfOrigin && (
                            <>
                              {" "}
                              <TableCell align="right">Cgst(%)</TableCell>
                              <TableCell align="right">Cgst Amt</TableCell>
                              <TableCell align="right">Sgst(%)</TableCell>
                              <TableCell align="right">Sgst Amt</TableCell>
                            </>
                          )}
                        {(!state?.party?.stateOfOrigin ||
                          !state?.store?.stateOfOrigin) && (
                          <>
                            <TableCell align="right">Igst(%)</TableCell>
                            <TableCell align="right">Igst Amt</TableCell>
                          </>
                        )}
                        <TableCell align="right">Total Amt</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {/* {dummyProducts.map((prd, index) => ( */}
                      {state.prds.map((prd, index) => (
                        <TableRow
                          key={prd.productId || index}
                          sx={{
                            "& > *": { whiteSpace: "nowrap" },
                          }}
                        >
                          <TableCell>
                            <Box display="flex" justifyContent="center">
                              <IconButton
                                onClick={() => addRow(index)}
                                disabled={!prd?.productId}
                                sx={{ mr: 0.5 }}
                              >
                                <AddOutlined sx={{ color: "#4caf50" }} />
                              </IconButton>
                              <IconButton
                                onClick={() => removeRow(index)}
                                sx={{ color: "#f44336" }}
                              >
                                <DeleteOutlined />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Tooltip
                              title={
                                !state?.party?.accountId
                                  ? "Select a party & store first to enable product selection"
                                  : ""
                              }
                              arrow
                              placement="top"
                            >
                              <span>
                                <AutoComplete
                                  returnObj
                                  placeholder="Product"
                                  idKey="productId"
                                  labelKey="productName"
                                  isLoading={prdFetch}
                                  disabled={
                                    !state?.party?.accountId ||
                                    !state?.store?.storeId
                                  }
                                  data={
                                    prdCbo?.filter(
                                      (pd) =>
                                        !state.prds.some(
                                          (ps, i) =>
                                            ps.productId === pd.productId &&
                                            i !== index
                                        )
                                    ) || []
                                  }
                                  // data={prdCbo || []}
                                  value={prd?.productId}
                                  onChange={(e) => openQtyModal(e, index)}
                                  {...(!isEdit && {
                                    onFocus: () => handleChange("getPrd", true),
                                  })}
                                />
                              </span>
                            </Tooltip>
                          </TableCell>
                          {console.log("prd", prd)}
                          <TableCell>{prd?.hsnCode}</TableCell>
                          <TableCell align="right">
                            <Input
                              alignRight
                              type="amt"
                              label="Quantity"
                              noOfDec={prd?.noOfDecimalMain}
                              endAdornment={
                                prd?.uomSymbolMain && `/${prd?.uomSymbolMain}`
                              }
                              value={prd?.totalQty}
                              error={state.errors[`prd-${index}`]?.totalQty}
                              onFocus={() => {
                                if (!prd?.productId) {
                                  // Set error in errors object
                                  setState((prev) => ({
                                    ...prev,
                                    errors: {
                                      ...prev.errors,
                                      [`prd-${index}`]: {
                                        ...prev.errors[`prd-${index}`],
                                        totalQty:
                                          "Please select a product first",
                                      },
                                    },
                                  }));
                                  return;
                                }

                                // Clear error if product exists
                                setState((prev) => ({
                                  ...prev,
                                  errors: {
                                    ...prev.errors,
                                    [`prd-${index}`]: {
                                      ...prev.errors[`prd-${index}`],
                                      totalQty: "",
                                    },
                                  },
                                }));
                                if (!preventReopen) {
                                  openQtyModal(prd, index);
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Input
                              alignRight
                              type="amt"
                              label="Quantity(S)"
                              noOfDec={prd?.noOfDecimalSub}
                              endAdornment={
                                prd?.uomSymbolSub && `/${prd?.uomSymbolSub}`
                              }
                              value={prd?.totalQtys}
                              error={state.errors[`prd-${index}`]?.totalQtys}
                              onFocus={() => {
                                if (!prd?.productId) {
                                  // Set error in errors object
                                  setState((prev) => ({
                                    ...prev,
                                    errors: {
                                      ...prev.errors,
                                      [`prd-${index}`]: {
                                        ...prev.errors[`prd-${index}`],
                                        totalQtys:
                                          "Please select a product first",
                                      },
                                    },
                                  }));
                                  return;
                                }
                                setState((prev) => ({
                                  ...prev,
                                  errors: {
                                    ...prev.errors,
                                    [`prd-${index}`]: {
                                      ...prev.errors[`prd-${index}`],
                                      totalQtys: "",
                                    },
                                  },
                                }));
                                if (!preventReopen) {
                                  openQtyModal(prd, index);
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {fixedNoRound(prd?.avgRate, dec)}
                          </TableCell>
                          <TableCell align="right">
                            {fixedNoRound(prd?.totalAmount, dec)}
                          </TableCell>
                          {state?.party?.stateOfOrigin &&
                            state?.store?.stateOfOrigin && (
                              <>
                                <TableCell align="right">
                                  {fixedNoRound(prd?.cgstPrct, 2)}
                                </TableCell>
                                <TableCell align="right">
                                  {fixedNoRound(prd?.totalCgst, dec)}
                                </TableCell>
                                <TableCell align="right">
                                  {fixedNoRound(prd?.sgstPrct, 2)}
                                </TableCell>
                                <TableCell align="right">
                                  {fixedNoRound(prd?.totalSgst, dec)}
                                </TableCell>
                              </>
                            )}
                          {(!state?.party?.stateOfOrigin ||
                            !state?.store?.stateOfOrigin) && (
                            <>
                              <TableCell align="right">
                                {fixedNoRound(prd?.igstPrct, 2)}
                              </TableCell>
                              <TableCell align="right">
                                {fixedNoRound(prd?.totalIgst, dec)}
                              </TableCell>
                            </>
                          )}
                          <TableCell align="right">
                            {fixedNoRound(prd?.totalAmount, dec)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                {/* {state.isQtyModalOpen && ( */}
                <QuantityModal
                  isOpen={state.isQtyModalOpen}
                  onClose={(it) => handleOnClose(it)}
                  party={state?.party ?? {}}
                  product={state.newPrd ?? {}}
                  items={state?.newPrd?.items ?? []}
                  isEdit={isEdit}
                  sso={state?.store?.stateOfOrigin}
                />
                {/* )} */}
              </Grid>
            </Grid>
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: 4,
                gap: 2,
              }}
            >
              <Btn
                title="Cancel"
                variant="outlined"
                onClick={() => navigate(pathNames.PurchaseOrder)}
                btnStyle={{
                  width: "fit-content",
                }}
              />

              <Btn
                title={
                  mode === "create"
                    ? "Create Purchase Order"
                    : "Update Purchase Order"
                }
                startIcon={<SaveIcon />}
                onClick={handleCreate}
                btnStyle={{
                  width: "fit-content",
                }}
              />
            </Box>
          </MainCard>
        </Transitions>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditPurchaseOrder;
