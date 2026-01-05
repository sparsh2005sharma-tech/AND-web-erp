import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import { MainCard, Input, DateInput, Btn, Title } from "@/common";
import {
  useCreateCurrencyMutation,
  useUpdateCurrencyMutation,
} from "@/services/masterServices/productInfo";
import { formatDayjsDate, getObj, parseError } from "@/utilities/utils";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { currencyValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";
import { Box } from "@mui/material";

const initialState = {
  currencyName: "",
  currencySubName: "",
  currencySymbol: "",
  runningRate: 0.0,
  costingRate: 0.0,
  bankDetail: "",
  deactivateDate: null,
  errors: {},
};

const CreateOrEditCurrency = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createCur] = useCreateCurrencyMutation();
  const [updateCur] = useUpdateCurrencyMutation();
  const { mode = "create", data: curData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";
  const [state, setState] = useState(initialState);
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.CUR,
    mode,
    name: state?.currencyName,
    editModeName: curData?.currencyName ?? "",
  });

  useEffect(() => {
    if (isEdit && curData && getObj(curData).count > 0) {
      setState({
        ...state,
        currencyName: curData?.currencyName ?? "",
        currencySubName: curData?.currencySubName ?? "",
        currencySymbol: curData?.currencySymbol ?? "",
        runningRate: curData?.runningRate ?? 0,
        costingRate: curData?.costingRate ?? 0,
        bankDetail: curData?.bankDetail ?? "",
        deactivateDate: curData?.dactiveDate ?? null,
      });
    }
  }, []);

  const handleInputChange = (key, val) => {
    setState((prevState) => ({
      ...prevState,
      [key]: val,
      errors: {
        ...prevState.errors,
        [key]: "",
      },
    }));
  };

  const handleCreate = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      currencyName,
      currencySubName,
      currencySymbol,
      runningRate,
      costingRate,
      bankDetail,
      deactivateDate,
    } = state;

    try {
      const validationRes = await currencyValidationSchema.validate(
        {
          currencyName,
          currencySubName,
          currencySymbol,
          runningRate,
          costingRate,
        },
        { abortEarly: false }
      );
      if (validationRes) {
        let payload = {
          currencyName,
          currencySubName,
          currencySymbol,
          runningRate,
          costingRate,
          bankDetail,
        };
        if (!isEdit) {
          await createCur(payload).unwrap();
        } else {
          payload = {
            currencyId: curData?.currencyId,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateCur(payload).unwrap();
        }
        dispatch(
          showToast({
            message: `Currency ${isEdit ? "Updated" : "Created"} Successfully!`,
          })
        );
      }
      navigate(pathNames.CurrencyMaster);
    } catch (error) {
      const errObj = parseError(error);
      setState({
        ...state,
        errors: errObj,
      });
      if (Object?.keys(errObj)?.length === 0) {
        dispatch(
          showToast({
            message:
              error?.data?.message ?? error?.message ?? "Something Went Wrong",
            alert: { variant: "filled", color: "error" },
          })
        );
      }
      console.log("error in handle create currency", error);
    } finally {
      dispatch(setLoader(false));
    }
  };

  return (
    <Grid
      size={{ xs: 12 }}
      container
      justifyContent="center"
      alignItems="center"
      sx={GlobalStyles.grid}
    >
      <MainCard sx={{ maxWidth: { xs: 720, sm: 622 } }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <Input
              label="Currency Name"
              required
              value={state.currencyName}
              onChange={(e) =>
                handleInputChange("currencyName", e.target.value)
              }
              error={state.errors["currencyName"]}
              msg={msg}
              msgColor={status === false ? "red" : "green"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Sub Name"
              required
              value={state.currencySubName}
              onChange={(e) =>
                handleInputChange("currencySubName", e.target.value)
              }
              error={state.errors["currencySubName"]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Symbol"
              required
              value={state.currencySymbol}
              onChange={(e) =>
                handleInputChange("currencySymbol", e.target.value)
              }
              error={state.errors["currencySymbol"]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Costing Rate"
              required
              type="amt"
              noOfDec={4}
              value={state.costingRate}
              onChange={(e) => handleInputChange("costingRate", e.target.value)}
              error={state.errors["costingRate"]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Running Rate"
              required
              type="amt"
              noOfDec={4}
              value={state.runningRate}
              onChange={(e) => handleInputChange("runningRate", e.target.value)}
              error={state.errors["runningRate"]}
            />
          </Grid>
          {isEdit && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <DateInput
                value={state.deactivateDate}
                label="Deactivate Date"
                onChange={(e) =>
                  handleInputChange("deactivateDate", formatDayjsDate(e))
                }
              />
            </Grid>
          )}
          <Grid size={{ xs: 12 }}>
            <Input
              label="Bank Detail"
              value={state.bankDetail}
              multiline
              rows={6}
              onChange={(e) => handleInputChange("bankDetail", e.target.value)}
            />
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
            onClick={() => navigate(pathNames.CurrencyMaster)}
            btnStyle={{
              width: "fit-content",
            }}
          />
          <Btn
            title={`${isEdit ? "Update" : "Create"} Currency`}
            onClick={handleCreate}
            btnStyle={{
              width: "fit-content",
            }}
          />
        </Box>
      </MainCard>
    </Grid>
  );
};

export default CreateOrEditCurrency;
