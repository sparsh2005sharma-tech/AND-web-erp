import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import {
  GlobalStyles,
  Grid,
  useMediaQuery,
  Box,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
} from "@mui/material";
import { AddOutlined, Save as SaveIcon } from "@mui/icons-material";
import {
  AutoComplete,
  Btn,
  DateInput,
  Input,
  MainCard,
  SimpleBarScroll,
  Transitions,
} from "@/common";
import { localStorageKeys } from "@/utilities/constant";
import {
  formatDayjsDate,
  getObj,
  isValidDate,
  parseError,
} from "@/utilities/utils";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { enValidationSchema } from "@/utilities/validation";
import {
  useCreateInwardMutation,
  useUpdateInwardMutation,
  useGetInwardByIdQuery,
  useGetLastInwardByDocDateNStoreQuery,
  useGetInwardPOByAccIdQuery,
  useGetInwardPOProdByStoreNPoIdQuery,
  useGetInwardPOProdItemsByPoNProdIdQuery,
  useGetGateEntryCboQuery,
} from "@/services/inout";
import { useGetAccHeadCboQuery } from "@/services/masterServices/accInfoServices";
import { useGetStoreCboQuery } from "@/services/masterServices/productInfo";
import pathNames from "@/utilities/pathNames";
import { DeleteOutlined } from "@ant-design/icons";

const initialState = {
  documentNo: null,
  documentDate: formatDayjsDate(new Date()),
  lastEnNo: "",
  lastEnDate: "",
  documentType: "",
  ordId: null,
  prd: {},
  storeId: null,
  fromStoreId: null,
  accountId: null,
  accountIdOsjDirect: null,
  cashAccountName:"",
  gateEntryMdocNo: null,
  challanNo: "",
  challanDate: null,
  documentRemark: "",
  inwardProductLegerJson: [],

  getStore: false,
  getAcc: false,
  getGN: false,
  getPO: false,
  getPrd: false,
  getItem: false,
  errors: {},
};

const CreateOrEditInward = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const xsRange = useMediaQuery("(min-width:407px) and (max-width:765px)");
  const isXs = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const isMd = useMediaQuery("(max-width:1130px)");
  const isSm = useMediaQuery("(min-width:765px) and (max-width:1365px)");
  const isRange = useMediaQuery("(min-width:765px) and (max-width:1700px)");
  const [createIW] = useCreateInwardMutation();
  const [updateIW] = useUpdateInwardMutation();
  const [state, setState] = useState(initialState);
  const {
    user_details: { userName = "" },
    fin_year,
  } = useSelector((state) => state.auth);
  const { mode = "create", data: enData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";
  const isFU = state.documentType === "FU";
  const { data: lastEN } = useGetLastInwardByDocDateNStoreQuery(
    { dt: state.documentDate, store: state.storeId },
    {
      skip:
        isEdit ||
        !state.storeId ||
        !isValidDate(state.documentDate) ||
        !state.documentDate,
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: acc, isFetching: accFetch } = useGetAccHeadCboQuery(
    { DeactiveType: "NO" },
    {
      skip: !state.getAcc && !isEdit,
    }
  );
  const { data: store, isFetching: storeFetch } = useGetStoreCboQuery(
    { DeactiveType: "NO" },
    {
      skip: !state.getStore && !isEdit,
    }
  );
  const { data: gn, isFetching: gnFetch } = useGetGateEntryCboQuery(
    { DeactiveType: "NO" },
    {
      skip: !state.getGN && !isEdit,
    }
  );
  const { data: po, isFetching: poFetch } = useGetInwardPOByAccIdQuery(
    { id: state.accountId, dt: state.documentDate },
    {
      skip:
        isEdit ||
        (!isEdit && !state.getPO) ||
        !state.accountId ||
        !isValidDate(state.documentDate) ||
        !state.documentDate,
      refetchOnMountOrArgChange: true,
    }
  );
  const { data: prd, isFetching: prdFetch } =
    useGetInwardPOProdByStoreNPoIdQuery(
      { store: state.storeId, po: state.ordId },
      {
        skip:
          isEdit ||
          (!isEdit && !state.getPrd) ||
          !state.storeId ||
          !state.ordId,
        refetchOnMountOrArgChange: true,
      }
    );
  const { data: items, isFetching: itemsFetch } =
    useGetInwardPOProdItemsByPoNProdIdQuery(
      { po: state.ordId, prd: state.prdId },
      {
        skip:
          isEdit || (!isEdit && !state.getItem) || !state.ordId || !state.prdId,
        refetchOnMountOrArgChange: true,
      }
    );

  useEffect(() => {
    const { documentNo, documentDate } = lastEN || {};
    if (lastEN) {
      setState((prev) => ({
        ...prev,
        documentNo: documentNo + 1,
        lastEnNo: documentNo,
        lastEnDate: documentDate,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastEN, state.storeId]);

  useEffect(() => {
    if (isEdit && enData && getObj(enData).count) {
      setState((prev) => ({
        ...prev,
        documentNo: enData?.documentNo,
        documentDate: enData?.documentDate,
        documentType: enData?.documentType,
        storeId: enData?.storeId,
        fromStoreId: enData?.fromStoreId,
        accountId: enData?.accountId,
        challanNo: enData?.challanNo,
        challanDate: enData?.challanDate,
        orderNo: enData?.orderNo,
        orderDate: enData?.orderDate,
        quantity: enData?.quantity,
        transportName: enData?.transportName,
        grNo: enData?.grNo,
        grDate: enData?.grDate,
        driverName: enData?.driverName,
        vehicleNo: enData?.vehicleNo,
        productDetail: enData?.productDetail,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(key, val) {
    let value = val;
    if (key.toUpperCase().includes("DATE")) {
      value = formatDayjsDate(val);
    }

    setState({
      ...state,
      [key]: value,
      errors: {
        ...state.errors,
        [key]: "",
      },
    });
  }

  const handleCreate = async (e) => {
    dispatch(setLoader(true));
    e?.preventDefault();
    const {
      documentNo,
      documentDate,
      documentType,
      accountId,
      fromStoreId,
      storeId,
      challanNo,
      challanDate,
      orderNo,
      orderDate,
      quantity,
      transportName,
      grNo,
      grDate,
      driverName,
      vehicleNo,
      productDetail,
    } = state;

    try {
      await enValidationSchema.validate(
        {
          documentNo,
          documentDate,
          documentType,
          storeId,
          accountId,
          fromStoreId,
          challanNo,
          challanDate,
        },
        {
          abortEarly: false,
          context: {
            accReq: !isFU,
            fStoreReq: isFU,
          },
        }
      );
      let payload = {
        financialYear: fin_year,
        documentNo,
        documentDate,
        documentType,
        accountId: isFU ? null : accountId,
        fromStoreId: isFU ? fromStoreId : null,
        storeId,
        challanNo,
        challanDate,
        orderNo,
        orderDate,
        quantity,
        transportName,
        grNo,
        grDate,
        driverName,
        vehicleNo,
        productDetail,
        updateId: 1,
      };
      if (!isEdit) {
        await createEN(payload).unwrap();
      } else {
        payload.mdocNo = enData?.mdocNo;
        payload.updateId = enData?.updateId + 1;
        await updateEN(payload).unwrap();
      }
      dispatch(
        showToast({
          message: `Gate Entry ${isEdit ? "Updated" : "Created"} Successfully!`,
        })
      );
      navigate(pathNames.GateEntry);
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
              <Grid container size={{ xs: 12 }}>
                {!isXs && (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <AutoComplete
                      required
                      idKey="storeId"
                      labelKey="storeName"
                      label="Unit"
                      value={state?.storeId}
                      isLoading={storeFetch}
                      data={store ?? []}
                      error={state?.errors?.storeId ?? ""}
                      onChange={(e) => handleChange("storeId", e)}
                      {...(!isEdit && {
                        onFocus: () => handleChange("getStore", true),
                      })}
                    />
                  </Grid>
                )}
                <Grid
                  container
                  size={{ xs: 12, sm: 6, md: 8 }}
                  spacing={2}
                  justifyContent="flex-end"
                >
                  <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, lg: 3 }}>
                    <Input
                      required
                      type="number"
                      label="Inward No"
                      readOnly={isEdit}
                      value={state.documentNo}
                      error={state?.errors?.documentNo ?? ""}
                      onChange={(e) =>
                        handleChange("documentNo", e.target.value)
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, lg: 3.5 }}>
                    <DateInput
                      label="Inward Date"
                      value={state.documentDate}
                      onChange={(e) => handleChange("documentDate", e)}
                      error={state?.errors?.documentDate ?? ""}
                      sx={{
                        textAlign: "right",
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid
                container
                size={{ xs: 12 }}
                direction={{ xs: "column-reverse", sm: "row" }}
              >
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    required
                    label="Type"
                    value={state.documentType}
                    data={[
                      { id: "WA", name: "Challan" },
                      { id: "WB", name: "Free Trade Sample" },
                      { id: "WC", name: "From Unit" },
                      { id: "WD", name: "Delivery Challan" },
                      { id: "WE", name: "Delivery Challan (Return)" },
                      { id: "WF", name: "Out Side Job" },
                      { id: "WG", name: "Received For Jobwork" },
                      { id: "WH", name: "Stock Received (Sister Unit)" },
                      { id: "WI", name: "Sale Return" },
                      { id: "WJ", name: "Out Side Job (Direct)" },
                    ]}
                    error={state?.errors?.documentType ?? ""}
                    onChange={(e) => handleChange("documentType", e)}
                  />
                </Grid>
                {isXs && (
                  <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, md: 4 }}>
                    <AutoComplete
                      required
                      idKey="storeId"
                      labelKey="storeName"
                      label="Unit"
                      value={state?.storeId}
                      isLoading={storeFetch}
                      data={store}
                      error={state?.errors?.storeId ?? ""}
                      onChange={(e) => handleChange("storeId", e)}
                      {...(!isEdit && {
                        onFocus: () => handleChange("getStore", true),
                      })}
                    />
                  </Grid>
                )}

                <Grid
                  container
                  size={{ xs: 12, sm: 6, md: 8 }}
                  spacing={2}
                  // direction={{ xs: xsRange ? "row" : "column", sm: "row" }}
                  justifyContent="flex-end"
                >
                  <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, lg: 3 }}>
                    <Input
                      disabled
                      type="number"
                      label="Last Inward No"
                      value={state.lastEnNo}
                    />
                  </Grid>
                  <Grid size={{ xs: xsRange ? 6 : 12, sm: 6, lg: 3.5 }}>
                    <DateInput
                      disabled
                      label="Last Inward Date"
                      value={state.lastEnDate}
                      sx={{
                        textAlign: "right",
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  required
                  idKey={"accountId"}
                  labelKey={"accountName"}
                  label={"Party"}
                  value={state?.accountId}
                  isLoading={accFetch}
                  data={acc}
                  error={state?.errors?.["accountId"] ?? ""}
                  onChange={(e) => handleChange("accountId", e)}
                  {...(!isEdit && {
                    onFocus: () => handleChange("getAcc", true),
                  })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  required
                  label={"Party (Cash)"}
                  value={state?.cashAccountName}
                  error={state?.errors?.cashAccountName ?? ""}
                  onChange={(e) => handleChange("cashAccountName", e.target.value)}
                />
              </Grid>
              <Grid container size={{ xs: 12, sm: 6, md: 4 }}>
                <Grid container size={{ xs: 12 }}>
                  <AutoComplete
                    required
                    label={"Gate Entry"}
                    data={gn ?? []}
                    isLoading={gnFetch}
                    value={state?.gateEntryNo}
                    error={state?.errors?.gateEntryNo ?? ""}
                    onChange={(e) => handleChange("gateEntryNo", e)}
                    {...(!isEdit && {
                      onFocus: () => handleChange("getGN", true),
                    })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Input
                    label="Bill/Chalan No"
                    value={state.challanNo}
                    error={state?.errors?.challanNo ?? ""}
                    onChange={(e) => handleChange("challanNo", e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DateInput
                    label="Bill/Chalan Date"
                    value={state.challanDate}
                    error={state?.errors?.challanDate ?? ""}
                    onChange={(e) => handleChange("challanDate", e)}
                  />
                </Grid>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 8 }}>
                <Input
                  multiline
                  rows={4.3}
                  label="Remark"
                  value={state.remark}
                  onChange={(e) => handleChange("remark", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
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
                        {[
                          { label: "Action", width: 10, align: "center" },
                          { label: "Order No", width: 300 },
                          { label: "Product Name", width: 350 },
                          { label: "HSN" },
                          { label: "Uom", width: 150 },
                          { label: "Qty", width: 150, align: "right" },
                          // { label: "Uom(Sub)", width: 50 },
                          { label: "Qty(S)", width: 150, align: "right" },
                          { label: "Rate", width: 150, align: "right" },
                          { label: "Amount", width: 150, align: "right" },
                        ].map((hdr, idx) => (
                          <TableCell
                            key={idx}
                            align={hdr?.align}
                            sx={{ width: hdr.width }}
                          >
                            {hdr.label}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>
                          <Box display="flex" justifyContent="center">
                            <IconButton
                              // onClick={() => addRow(index)}
                              // disabled={!prd?.productId}
                              sx={{ mr: 0.5 }}
                            >
                              <AddOutlined sx={{ color: "#4caf50" }} />
                            </IconButton>
                            <IconButton
                              // onClick={() => removeRow(index)}
                              sx={{ color: "#f44336" }}
                            >
                              <DeleteOutlined />
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <AutoComplete
                            required
                            placeholder="Order No"
                            data={po ?? []}
                            isLoading={poFetch}
                            value={state?.ordId}
                            onChange={(e) => handleChange("ordId", e)}
                            {...(!isEdit && {
                              onFocus: () => handleChange("getPO", true),
                            })}
                          />
                        </TableCell>
                        <TableCell>
                          <AutoComplete
                            required
                            idKey="productId"
                            labelKey="productName"
                            placeholder="Product"
                            data={prd ?? []}
                            isLoading={prdFetch}
                            value={state?.prd?.productId}
                            onChange={(e) => handleChange("prd", e)}
                            {...(!isEdit && {
                              onFocus: () => handleChange("getPrd", true),
                            })}
                          />
                        </TableCell>
                        <TableCell>HSN</TableCell>
                        <TableCell>
                          <AutoComplete placeholder="Uom" />
                        </TableCell>
                        <TableCell>
                          <Input alignRight type="amt" placeholder="Qty" />
                        </TableCell>
                        <TableCell>
                          <Input alignRight type="amt" placeholder="Qty(S)" />
                        </TableCell>
                        <TableCell>
                          <Input alignRight type="amt" placeholder="Rate" />
                        </TableCell>
                        <TableCell>
                          <Input alignRight type="amt" placeholder="Amount" />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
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
                onClick={() => navigate(pathNames.Inward)}
                btnStyle={{
                  width: "fit-content",
                }}
              />

              <Btn
                title={`${mode === "create" ? "Create" : "Update"} Inward`}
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

export default CreateOrEditInward;
