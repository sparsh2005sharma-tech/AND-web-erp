import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import { MainCard, Input, DateInput, Btn, Title } from "@/common";
import {
  useCreateSizeMutation,
  useUpdateSizeMutation,
} from "@/services/masterServices/productInfo";
import { formatDayjsDate, parseError } from "@/utilities/utils";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { createSizeValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";

const initialState = {
  sizeName: "",
  sizeAlia: "",
  printOrder: null,
  deactivateDate: null,
  errors: {},
};

const CreateOrEditSize = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createSize] = useCreateSizeMutation();
  const [updateSize] = useUpdateSizeMutation();
  const { mode = "create", data: sizeData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.SIZE,
    mode,
    name: state?.sizeName,
    editModeName: sizeData?.sizeName ?? "",
  });
  useEffect(() => {
    if (mode === "edit" && sizeData && Object.keys(sizeData).length > 0) {
      setState({
        ...state,
        sizeName: sizeData?.sizeName ?? "",
        sizeAlia: sizeData?.sizeAlia ?? "",
        printOrder: sizeData?.printOrder ?? null,
        deactivateDate: sizeData?.dactiveDate ?? null,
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
    const { sizeName, sizeAlia, printOrder, deactivateDate } = state;
    try {
      let toast = "";
      const validationRes = await createSizeValidationSchema.validate(
        { sizeName, sizeAlia },
        { abortEarly: false }
      );
      let payload = {
        sizeName,
        sizeAlia,
        printOrder,
      };
      if (validationRes) {
        if (mode === "create") {
          await createSize(payload).unwrap();
          toast = "Size Created Successfully!";
        } else {
          payload = {
            sizeId: sizeData?.sizeId ?? null,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateSize(payload).unwrap();
          toast = "Size Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.SizeMaster);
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
    } finally {
      dispatch(setLoader(false));
    }
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      sx={GlobalStyles.grid}
    >
      <MainCard sx={GlobalStyles.card}>
        {msg && (
          <Title
            title={msg}
            titleStyle={{
              fontSize: "12px",
              color: status === false ? "red" : "green",
            }}
            containerStyle={{ pb: 1.3 }}
          />
        )}
        <Grid container spacing={2}>
          <Grid  size={{ xs: 6 }}>
            <Input
              label="Size Name"
              value={state.sizeName}
              placeholder="Enter Size Name"
              required
              onChange={(e) => handleInputChange("sizeName", e.target.value)}
              error={state.errors["sizeName"]}
            />
          </Grid>
          <Grid  size={{ xs: 6 }}>
            <Input
              required
              label="Size Alias"
              value={state.sizeAlia}
              placeholder="Enter Size Alias"
              error={state?.errors?.sizeAlia ?? ""}
              onChange={(e) => handleInputChange("sizeAlia", e.target.value)}
            />
          </Grid>
          {mode === "edit" && (
            <Grid  size={{ xs: 6 }}>
              <DateInput
                label="Deactivate Date"
                value={state.deactivateDate}
                onChange={(e) =>
                  handleInputChange("deactivateDate", formatDayjsDate(e))
                }
              />
            </Grid>
          )}
          <Grid  size={{ xs: 6 }}>
            <Input
              label="Print Order"
              value={state.printOrder}
              placeholder="Enter Print Order"
              type="number"
              onChange={(e) => handleInputChange("printOrder", e.target.value)}
            />
          </Grid>
          <Stack direction="row" spacing={3} width="70%" margin="0 auto">
            <Btn
              title="cancel"
              onClick={() => navigate(-1)}
              variant="outlined"
            />
            <Btn
              title={mode === "create" ? "Create" : "Update"}
              disabled={!status}
              onClick={handleCreate}
            />
          </Stack>
        </Grid>
      </MainCard>
    </Grid>
  );
};

export default CreateOrEditSize;
