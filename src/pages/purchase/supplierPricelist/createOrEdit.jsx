import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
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
} from "@mui/material";
import {
  AddAPhoto,
  Close,
  ExpandMore as ExpandMoreIcon,
  Save as SaveIcon,
  DeleteOutlineOutlined,
} from "@mui/icons-material";
import {
  AutoComplete,
  Btn,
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
import ItemAddModel from "./itemAddModel";
import { SupPriceListCreateSchema } from "@/utilities/validation";
import {
  useCreateSupPriceListMutation,
  useLazyGetSupPriceListByIdQuery,
  useUpdateSupPriceListMutation,
} from "@/services/purchaseServices";
import pathNames from "@/utilities/pathNames";

const initialState = {
  accountId: null,
  accountAddress: "",
  currencyId: null,
  primaryCurrency: true,
  documentRemark: "",
  fhSup: false,
  fhCur: false,
  newProd: {},
  prods: [],
  expndProds: new Set(),
  openItemModel: null,
};

const calcNetRate = (row, nod = 3) => {
  const rate = parseFloat(row.productRate) || 0;
  const discount = parseFloat(row.discountPercentage) || 0;
  const cgst = parseFloat(row.cgstPercentage) || 0;
  const sgst = parseFloat(row.sgstPercentage) || 0;

  const discounted = rate - (rate * discount) / 100;
  const tax = rate * ((cgst + sgst) / 100);
  const netRate = discounted + tax;
  return netRate.toFixed(nod);
};

const CreateOrEditSupPrList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [CreateSupPriceList] = useCreateSupPriceListMutation();
  const [UpdateSupPriceList] = useUpdateSupPriceListMutation();
  const [getSupItems] = useLazyGetSupPriceListByIdQuery();
  const { mode = "create", data: prcLstData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";
  const { data } = useGetProductCboQuery({ DeactiveType: "NO" });
  // const { data } = useGetProductCboQuery();
  const [state, setState] = useState(initialState);
  const [expanded, setExpanded] = useState({
    panel1: true,
    panel2: false,
    panel3: true,
  });
  const { data: sup, isFetching: supFetching } = useGetAccHeadCboQuery(
    {
      DeactiveType: "NO",
      TableName: "SUPPRLISTA",
      MdocNo: isEdit ? prcLstData?.mdocNo ?? 0 : 0,
      AccountClass: "PY",
    },
    { skip: !state.fhSup && !isEdit }
  );
  const { data: cur, isFetching: curFetching } = useGetCurrencyCboQuery(
    { DeactiveType: "NO" },
    { skip: !state.fhCur && !isEdit }
  );

  const getPrd = useCallback(async () => {
    try {
      return await getSupItems(prcLstData?.mdocNo).unwrap();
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
        const supl = sup?.find((s) => s.accountId === prcLstData.accountId);
        const curr = cur?.find((s) => s.currencyId === prcLstData.currencyId);
        const prds = await getPrd(); // await the async call

        setState((prev) => ({
          ...prev,
          accountId: prcLstData.accountId ?? "",
          accountAddress: supl?.accountAddress ?? "",
          currencyId: prcLstData.currencyId ?? "",
          primaryCurrency: curr?.primaryCurrency === "Y" ? true : false,
          documentRemark: prcLstData.documentRemark ?? 0,
          prods: Object.values(
            prds?.supPrListItem?.reduce((acc, item) => {
              if (!acc[item.productId]) {
                acc[item.productId] = {
                  productId: item?.productId,
                  productName: item?.productName,
                  uomNameMain: item?.uomNameMain,
                  uomNameSub: item?.uomNameSub,
                  ratePerUom: item?.ratePerUom,
                  referenceExists: false,
                  items: [],
                };
              }

              acc[item.productId].items.push({
                ...item,
                netRate: calcNetRate(item) || 0.0,
                tolerancePercentage: item?.tolerancePecentage || 0.0,
              });

              acc[item.productId].referenceExists =
                acc[item.productId].referenceExists ||
                item.referenceExists === true;

              return acc;
            }, {}) ?? []
          ),
        }));
      };
      loadData();
    }
  }, [prcLstData?.mdocNo, sup, cur]);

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
      // expndProds: new Set([...prev.expndProds, prev.newProd?.productId]),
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
      (ud.accountId = val?.accountId),
        (ud.accountAddress = val?.accountAddress);
    } else if (key === "currencyId") {
      ud.currencyId = val?.currencyId;
      ud.primaryCurrency = val?.primaryCurrency === "Y" ? true : false;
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

  const handleClose = (itm, id) => {
    setState((prev) => {
      const updatedProds = prev.prods.map((p) =>
        p.productId === id ? { ...p, items: itm } : p
      );

      return { ...prev, openItemModel: null, prods: updatedProds };
    });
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
      await SupPriceListCreateSchema.validate(state, { abortEarly: false });
      let serialNo = 1;
      const supplierPriceListItemJson = prods.flatMap((prd) =>
        prd.items.map((itm) => ({
          ...itm,
          fsNo: serialNo++,
        }))
      );
      let payload = {
        accountId,
        currencyId,
        documentRemark,
        supplierPriceListItemJson,
        updateId: 1,
      };
      if (!isEdit) {
        await CreateSupPriceList(payload).unwrap();
      } else {
        payload.mdocNo = prcLstData?.mdocNo;
        payload.updateId = prcLstData?.updateId + 1;
        await UpdateSupPriceList(payload).unwrap();
      }
      dispatch(
        showToast({
          message: `Price List ${isEdit ? "Updated" : "Created"} Successfully!`,
        })
      );
      navigate(pathNames.SupPrList);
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
              sx={styles.acd}
            >
              <AccordionSummary
                {...styles.acdSmry}
                aria-controls="panel1-content"
                id="panel1-header"
              >
                <Title
                  title="Supplier Details"
                  titleStyle={{ color: "black" }}
                />
              </AccordionSummary>
              <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }} container direction="column">
                    <AutoComplete
                      returnObj
                      label="Supplier Name"
                      idKey="accountId"
                      labelKey="accountName"
                      data={sup}
                      value={state.accountId}
                      isLoading={supFetching}
                      onChange={(e) => handleChange("accountId", e)}
                      onFocus={() => handleChange("fhSup", true)}
                    />
                    <AutoComplete
                      returnObj
                      label="Currency"
                      idKey="currencyId"
                      labelKey="currencyName"
                      data={cur}
                      value={state.currencyId}
                      isLoading={curFetching}
                      onChange={(e) => handleChange("currencyId", e)}
                      onFocus={() => handleChange("fhCur", true)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Input
                      label="General Terms"
                      multiline
                      rows={4.3}
                      value={state.documentRemark}
                      onChange={(e) =>
                        handleChange("documentRemark", e.target.value)
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Input
                      label="Address"
                      multiline
                      rows={5}
                      value={state?.accountAddress}
                    />
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
            {/* {isEdit && (
              <Accordion
                expanded={expanded.panel2}
                onChange={handlePanels("panel2")}
                sx={styles.acd}
              >
                <AccordionSummary
                  {...styles.acdSmry}
                  aria-controls="panel2-content"
                  id="panel2-header"
                >
                  <Title
                    title="Common Updation"
                    titleStyle={{ color: "black", whiteSpace: "nowrap" }}
                  />
                </AccordionSummary>
                <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
                  <Stack direction="column" spacing={2}>
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                        <Input label="Cgst (%)" />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                        <Input label="Sgst (%)" />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                        <Input label="Igst (%)" />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                        <Input label="Discount (%)" />
                      </Grid>
                    </Grid>
                    <Box
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        p: 2,
                        pt: 1,
                      }}
                    >
                      <Typography variant="subtitle1" fontWeight={600}>
                        Rate
                      </Typography>
                      <Stack spacing={2} direction="row" alignItems="center">
                        <RadioGrp row={false}>
                          {[
                            { id: "prt", label: "Percantage" },
                            { id: "amt", label: "Amount" },
                          ].map((option, index) => (
                            <FormControlLabel
                              key={index}
                              value={option?.id ?? ""}
                              control={<Radio />}
                              label={option?.label ?? ""}
                            />
                          ))}
                        </RadioGrp>

                        <FormControl
                          component="fieldset"
                          sx={{
                            border: "1px solid #a19f9fc7",
                            borderRadius: 1,
                            p: 2,
                            pt: 1,
                            mt: 1,
                            width: "100%",
                          }}
                        >
                          <Stack
                            direction={{
                              xs: "column",
                              sm: "row",
                            }}
                            spacing={2}
                            width="100%"
                          >
                            <RadioGrp row sx={{ width: "100%" }}>
                              {[
                                { id: "i", label: "Increase" },
                                { id: "d", label: "Decrease" },
                                { id: "r", label: "Replace" },
                              ].map((option, index) => (
                                <FormControlLabel
                                  key={index}
                                  value={option?.id ?? ""}
                                  control={<Radio />}
                                  label={option?.label ?? ""}
                                />
                              ))}
                            </RadioGrp>
                            <Input placeholder="Enter Value" />
                          </Stack>
                        </FormControl>
                      </Stack>
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                      }}
                    >
                      <Btn
                        title="Change"
                        variant="dashed"
                        btnStyle={{
                          width: "fit-content",
                        }}
                      />
                    </Box>
                  </Stack>
                </AccordionDetails>
              </Accordion>
            )} */}
            <Accordion
              expanded={expanded.panel3}
              onChange={handlePanels("panel3")}
              sx={styles.acd}
            >
              <AccordionSummary
                {...styles.acdSmry}
                aria-controls="panel3-content"
                id="panel3-header"
              >
                <Title
                  title="Product Price List"
                  titleStyle={{ color: "black" }}
                />
              </AccordionSummary>
              <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 8, md: 4 }}>
                    <AutoComplete
                      placeholder="Select New Product"
                      returnObj
                      idKey="productId"
                      labelKey="productName"
                      data={data?.filter(
                        (prd) =>
                          !state.prods.some(
                            (p) => p.productId === prd.productId
                          )
                      )}
                      value={state?.newProd?.productId}
                      onChange={(e) => handleChange("newProd", e)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                    <Tooltip
                      arrow
                      title={
                        !state?.accountId || !state?.currencyId
                          ? "Please select supplier and currency first to add products"
                          : ""
                      }
                    >
                      <span>
                        <Btn
                          title="Add Product"
                          color="success"
                          sx={{
                            width: "fit-content",
                            fontSize: { xs: 12, sm: "1rem" },
                          }}
                          startIcon={<PlusOutlined />}
                          onClick={handleAddProduct}
                          disabled={!state?.accountId || !state?.currencyId}
                        />
                      </span>
                    </Tooltip>
                  </Grid>
                  {state?.prods?.map((prd) => (
                    <Grid size={{ xs: 12 }} key={prd?.productId}>
                      <Accordion
                        expanded={state.expndProds.has(prd.productId)}
                        onChange={() => handleProductToggle(prd.productId)}
                        sx={{ ...styles.acd, mb: 0 }}
                      >
                        <AccordionSummary
                          {...styles.acdSmry}
                          sx={{ backgroundColor: "whitesmoke" }}
                          aria-controls={`${prd?.productId}-${prd?.productName}-content`}
                          id={`${prd?.productId}-${prd?.productName}-header`}
                        >
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            justifyContent="space-between"
                            width="100%"
                          >
                            {console.log("prd", prd)}
                            <Title
                              title={`${prd?.productName} (${
                                prd?.items?.length || 0
                              } Item${
                                prd?.items?.length === 1 ? "" : "s"
                              } Added)`}
                              titleStyle={{ color: "black" }}
                            />
                            <IconButton
                              color="error"
                              disabled={prd?.referenceExists}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteProduct(prd?.productId);
                              }}
                              sx={{
                                cursor: "pointer",
                                fontSize: 18,
                              }}
                            >
                              <DeleteOutlined />
                            </IconButton>
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails
                          sx={{ padding: 3, pt: 1, backgroundColor: "white" }}
                        >
                          <Grid size={{ xs: 12 }}>
                            {prd?.items?.length > 0 ? (
                              <>
                                <span
                                  className="hoverEffect"
                                  style={{ marginBottom: 3 }}
                                  onClick={() =>
                                    handleChange(
                                      "openItemModel",
                                      prd?.productId
                                    )
                                  }
                                >
                                  Change Items
                                </span>
                                <TableContainer>
                                  <Table
                                    size="small"
                                    sx={{ minWidth: 0, tableLayout: "auto" }}
                                  >
                                    <TableHead>
                                      <TableRow
                                        sx={{
                                          "& > *": { whiteSpace: "nowrap" },
                                        }}
                                      >
                                        <TableCell
                                          align="center"
                                          sx={{ width: 20 }}
                                        >
                                          #
                                        </TableCell>
                                        <TableCell sx={{ width: 200 }}>
                                          Item Name
                                        </TableCell>
                                        <TableCell sx={{ width: 200 }}>
                                          Item Code
                                        </TableCell>
                                        <TableCell
                                          align="right"
                                          sx={{ width: 150 }}
                                        >
                                          Rate
                                        </TableCell>
                                        <TableCell sx={{ width: 50 }}>
                                          UOM
                                        </TableCell>
                                        <TableCell sx={{ width: 50 }}>
                                          Rate Status
                                        </TableCell>
                                        <TableCell
                                          align="right"
                                          sx={{ width: 150 }}
                                        >
                                          Discount(%)
                                        </TableCell>
                                        <TableCell align="right">
                                          CGST(%)
                                        </TableCell>
                                        <TableCell align="right">
                                          SGST(%)
                                        </TableCell>
                                        <TableCell align="right">
                                          Net Rate
                                        </TableCell>
                                        <TableCell
                                          align="right"
                                          sx={{ width: 150 }}
                                        >
                                          Tolerance(%)
                                        </TableCell>
                                        <TableCell
                                          align="right"
                                          sx={{ width: 150 }}
                                        >
                                          MOQ
                                        </TableCell>
                                        <TableCell sx={{ width: 150 }}>
                                          Status
                                        </TableCell>
                                        <TableCell>Terms</TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      {prd?.items?.map((itm) => (
                                        <TableRow
                                          key={itm?.tempId}
                                          sx={{
                                            "& > *": { whiteSpace: "nowrap" },
                                          }}
                                        >
                                          <TableCell align="center">
                                            <Tooltip title="Delete Row">
                                              <IconButton
                                              disabled={itm?.referenceExists}
                                                color="error"
                                                onClick={() =>
                                                  onDeleteItem(
                                                    itm?.tempId,
                                                    prd?.productId
                                                  )
                                                }
                                              >
                                                <DeleteOutlined />
                                              </IconButton>
                                            </Tooltip>
                                          </TableCell>
                                          <TableCell>{itm?.itemName}</TableCell>
                                          <TableCell>{itm?.itemCode}</TableCell>
                                          <TableCell align="right">
                                            {itm?.productRate != null &&
                                            !isNaN(itm.productRate)
                                              ? Number(itm.productRate).toFixed(
                                                  state.primaryCurrency ? 3 : 4
                                                )
                                              : ""}
                                          </TableCell>
                                          <TableCell>
                                            {itm?.ratePerUom === "P"
                                              ? prd?.uomNameMain
                                              : prd?.uomNameSub}
                                          </TableCell>
                                          <TableCell>
                                            {itm?.rateStatus === "DC"
                                              ? "Decided"
                                              : "Not Decided"}
                                          </TableCell>
                                          <TableCell align="right">
                                            {formatAmount(
                                              itm?.discountPercentage
                                            )}
                                          </TableCell>
                                          <TableCell align="right">
                                            {formatAmount(itm?.cgstPercentage)}
                                          </TableCell>
                                          <TableCell align="right">
                                            {formatAmount(itm?.sgstPercentage)}
                                          </TableCell>
                                          <TableCell align="right">
                                            {safeNumFormat(
                                              itm?.netRate,
                                              state.primaryCurrency ? 3 : 4
                                            ) ||
                                              calcNetRate(
                                                itm,
                                                state.primaryCurrency ? 3 : 4
                                              )}
                                          </TableCell>
                                          <TableCell align="right">
                                            {formatAmount(
                                              itm?.tolerancePercentage
                                            )}
                                          </TableCell>
                                          <TableCell align="right">
                                            {safeNumFormat(
                                              itm?.productMoq,
                                              prd?.ratePerUom === "P"
                                                ? prd?.noDecMain
                                                : prd?.noDecSub
                                            )}
                                          </TableCell>
                                          <TableCell>
                                            {itm?.productStatus === "A"
                                              ? "Active"
                                              : "Deactive"}
                                          </TableCell>
                                          <TableCell>
                                            {itm?.productRemark}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </TableContainer>
                              </>
                            ) : (
                              <Btn
                                title="No Items added to this product!! Click Here to add"
                                color="secondary"
                                variant="dashed"
                                // btnStyle={{ width: "fit-content" }}
                                endIcon={<PlusOutlined />}
                                onClick={() =>
                                  handleChange("openItemModel", prd?.productId)
                                }
                              />
                            )}
                          </Grid>

                          {state.openItemModel === prd?.productId && (
                            <ItemAddModel
                              isOpen={state.openItemModel === prd?.productId}
                              onClose={(itm) =>
                                handleClose(itm, prd?.productId)
                              }
                              prod={prd ?? {}}
                              value={prd?.items ?? []}
                              prmCur={state.primaryCurrency}
                            />
                          )}
                        </AccordionDetails>
                      </Accordion>
                    </Grid>
                  ))}
                </Grid>
              </AccordionDetails>
            </Accordion>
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
                onClick={() => navigate(pathNames.SupPrList)}
                btnStyle={styles.btn}
              />

              <Btn
                title={
                  mode === "create" ? "Add Price List" : "Update Price List"
                }
                startIcon={<SaveIcon />}
                onClick={handleCreate}
                btnStyle={styles.btn}
              />
            </Box>
          </MainCard>
        </Transitions>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditSupPrList;

const styles = {
  acd: {
    marginBottom: 3,
    borderRadius: "8px",
    boxShadow: 3,
    transition: "all 300ms ease-in-out",
    "& button:focus, & button:focus-visible": {
      outline: "none",
    },
  },
  acdSmry: {
    expandIcon: <ExpandMoreIcon sx={{ color: "#5c5cf0" }} />,
    sx: {
      backgroundColor: "#EEEDFC",
      borderBottom: "1px solid",
      borderColor: "#D5D1F8",
      borderTopLeftRadius: "8px",
      borderTopRightRadius: "8px",
      "&:hover": {
        backgroundColor: "#B9B2F3",
      },
      "&.Mui-expanded": {
        backgroundColor: "#9C93EE",
      },
      transition: "background-color 200ms ease-in-out",
    },
  },
  btn: {
    width: "fit-content",
  },
};
