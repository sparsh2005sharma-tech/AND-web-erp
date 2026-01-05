import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import { GlobalStyles, Grid, useMediaQuery, Box } from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import {
  AutoComplete,
  Btn,
  DateInput,
  Input,
  MainCard,
  Transitions,
} from "@/common";
import { localStorageKeys } from "@/utilities/constant";
import { formatDayjsDate, getObj, isValidDate, parseError } from "@/utilities/utils";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { enValidationSchema } from "@/utilities/validation";
import {
  useCreateGateEntryMutation,
  useUpdateGateEntryMutation,
  useGetLastEntryByDocDateNStoreQuery,
} from "@/services/inout";
import { useGetAccHeadCboQuery } from "@/services/masterServices/accInfoServices";
import { useGetStoreCboQuery } from "@/services/masterServices/productInfo";
import pathNames from "@/utilities/pathNames";

const initialState = {
  documentNo: null,
  documentDate: formatDayjsDate(new Date()),
  lastEnNo: "",
  lastEnDate: "",
  documentType: "",
  storeId: null,
  fromStoreId: null,
  accountId: null,
  challanNo: "",
  challanDate: null,
  orderNo: "",
  orderDate: null,
  quantity: "",
  transportName: "",
  grNo: "",
  grDate: null,
  driverName: "",
  vehicleNo: "",
  productDetail: "",
  getStore: false,
  getAcc: false,
  errors: {},
};



const CreateOrEditGateEntry = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const xsRange = useMediaQuery("(min-width:435px) and (max-width:765px)");
  const isMd = useMediaQuery("(max-width:1130px)");
  const isSm = useMediaQuery("(min-width:765px) and (max-width:1365px)");
  const isRange = useMediaQuery("(min-width:765px) and (max-width:1700px)");
  const [createEN] = useCreateGateEntryMutation();
  const [updateEN] = useUpdateGateEntryMutation();
  const [state, setState] = useState(initialState);
  const {
    user_details: { userName = "" },
    fin_year,
  } = useSelector((state) => state.auth);
  const { mode = "create", data: enData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";
  const isFU = state.documentType === "FU";
  const { data: lastEN } = useGetLastEntryByDocDateNStoreQuery(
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
    { DeactiveType: "NO", AccountClass: "PY" },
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
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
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
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 3, md: 2 }}>
                <Input
                  required
                  type="number"
                  label="Entry No"
                  readOnly={isEdit}
                  value={state.documentNo}
                  error={state?.errors?.documentNo ?? ""}
                  onChange={(e) => handleChange("documentNo", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 9, md: 10 }}>
                <DateInput
                  label="Entry Date"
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
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 3, md: 2 }}>
                <Input
                  disabled
                  type="number"
                  label="Last Entry No"
                  value={state.lastEnNo}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 9, md: 10 }}>
                <DateInput
                  disabled
                  label="Last Entry Date"
                  value={state.lastEnDate}
                  sx={{
                    width: {
                      xs: "100%",
                      sm: isSm ? "30%" : isRange ? "25%" : "20%",
                    },
                    textAlign: "right",
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <AutoComplete
                  required
                  label="Type"
                  value={state.documentType}
                  data={[
                    { id: "FU", name: "From Unit" },
                    { id: "OT", name: "Others" },
                  ]}
                  error={state?.errors?.documentType ?? ""}
                  onChange={(e) => handleChange("documentType", e)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 8 }}>
                <AutoComplete
                  required
                  idKey={isFU ? "storeId" : "accountId"}
                  labelKey={isFU ? "storeName" : "accountName"}
                  label={isFU ? "From Unit" : "Party"}
                  value={isFU ? state?.fromStoreId : state?.accountId}
                  isLoading={isFU ? storeFetch : accFetch}
                  data={
                    isFU
                      ? store?.filter((s) => s.storeId !== state?.storeId)
                      : acc
                  }
                  error={
                    state?.errors?.[isFU ? "fromStoreId" : "accountId"] ?? ""
                  }
                  onChange={(e) =>
                    handleChange(isFU ? "fromStoreId" : "accountId", e)
                  }
                  {...(!isEdit && {
                    onFocus: () =>
                      handleChange(isFU ? "getStore" : "getAcc", true),
                  })}
                />
              </Grid>

              <Grid size={{ xs: xsRange ? 6 : 12, sm: 3 }}>
                <Input
                  label="Bill/Chalan No"
                  value={state.challanNo}
                  error={state?.errors?.challanNo ?? ""}
                  onChange={(e) => handleChange("challanNo", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 3}}>
                <DateInput
                  label="Bill/Chalan Date"
                  value={state.challanDate}
                  error={state?.errors?.challanDate ?? ""}
                  onChange={(e) => handleChange("challanDate", e)}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 3 }}>
                <Input
                  label="GR NO"
                  value={state.grNo}
                  onChange={(e) => handleChange("grNo", e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: xsRange ? 6 : 12, sm: 3}}>
                <DateInput
                  label="GR Date"
                  value={state.grDate}
                  onChange={(e) => handleChange("grDate", e)}
                />
              </Grid>
              <Grid container size={{ xs: 12, sm: 6 }}>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <Input
                    label="Order NO"
                    value={state?.orderNo}
                    onChange={(e) => handleChange("orderNo", e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <DateInput
                    label="Order Date"
                    value={state.orderDate}
                    error={state?.errors?.orderDate ?? ""}
                    onChange={(e) => handleChange("orderDate", e)}
                  />
                </Grid>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <Input
                    label="Quantity"
                    value={state.quantity}
                    onChange={(e) => handleChange("quantity", e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: xsRange ? 6 : 12, sm: 6 }}>
                  <Input
                    label="Transporter Name"
                    value={state.transportName}
                    onChange={(e) =>
                      handleChange("transportName", e.target.value)
                    }
                  />
                </Grid>
              </Grid>
              {xsRange && (
                <>
                  <Grid size={{ xs: xsRange ? 6 : 12, sm: 4, md: 3 }}>
                    <Input
                      label="Driver Name"
                      value={state.driverName}
                      onChange={(e) =>
                        handleChange("driverName", e.target.value)
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: xsRange ? 6 : 12, sm: 4, md: 3 }}>
                    <Input
                      label="Vehicle No"
                      value={state.vehicleNo}
                      onChange={(e) =>
                        handleChange("vehicleNo", e.target.value)
                      }
                    />
                  </Grid>
                </>
              )}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  multiline
                  rows={4.3}
                  label="Particulars"
                  value={state.productDetail}
                  onChange={(e) =>
                    handleChange("productDetail", e.target.value)
                  }
                />
              </Grid>

              {!xsRange && (
                <>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Input
                      label="Driver Name"
                      value={state.driverName}
                      onChange={(e) =>
                        handleChange("driverName", e.target.value)
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Input
                      label="Vehicle No"
                      value={state.vehicleNo}
                      onChange={(e) =>
                        handleChange("vehicleNo", e.target.value)
                      }
                    />
                  </Grid>
                </>
              )}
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
                onClick={() => navigate(pathNames.GateEntry)}
                btnStyle={{
                  width: "fit-content",
                }}
              />

              <Btn
                title={
                  mode === "create" ? "Create Gate Entry" : "Update Gate Entry"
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

export default CreateOrEditGateEntry;
