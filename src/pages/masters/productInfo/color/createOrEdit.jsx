import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import { MainCard, Input, DateInput, Btn, Title } from "@/common";
import {
  useCreateColorMutation,
  useUpdateColorMutation,
} from "@/services/masterServices/productInfo";
import { useGetStateCboQuery } from "@/services/masterServices/stateServices";
import { formatDayjsDate, parseError } from "@/utilities/utils";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { createColorValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";

const initialState = {
  colourName: "",
  colourAlia: "",
  deactivateDate: null,
  errors: {},
};

const CreateOrEditColor = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createColor] = useCreateColorMutation();
  const [updateColor] = useUpdateColorMutation();
  const { mode = "create", data: colorData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const { data: stateData } = useGetStateCboQuery();
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.COLOR,
    mode,
    name: state?.colourName,
    editModeName: colorData?.colourName ?? "",
  });
  useEffect(() => {
    if (mode === "edit" && colorData && Object.keys(colorData).length > 0) {
      setState({
        ...state,
        colourName: colorData?.colourName ?? "",
        colourAlia: colorData?.colourAlia ?? "",
        deactivateDate: colorData?.dactiveDate ?? null,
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
    const { colourName, colourAlia, deactivateDate } = state;
    try {
      let toast = "";
      const validationRes = await createColorValidationSchema.validate(
        { colourName, colourAlia },
        { abortEarly: false }
      );
      let payload = {
        colourName,
        colourAlia,
      };
      if (validationRes) {
        if (mode === "create") {
          await createColor(payload).unwrap();
          toast = "Color Created Successfully!";
        } else {
          payload = {
            colourId: colorData?.colourId ?? null,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateColor(payload).unwrap();
          toast = "Color Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.ColorMaster);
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
        <Grid container spacing={2}>
          <Title
            title={msg}
            titleStyle={{
              fontSize: "12px",
              color: status === false ? "red" : "green",
            }}
            containerStyle={{ mb: -1 }}
          />
          <Input
            label="Color Name"
            value={state.colourName}
            placeholder="Enter Color Name"
            required
            onChange={(e) => handleInputChange("colourName", e.target.value)}
            error={state.errors["colourName"]}
          />
          <Input
            required
            label="Color Alias"
            value={state.colourAlia}
            placeholder="Enter Color Alias"
            error={state?.errors?.colourAlia ?? ""}
            onChange={(e) => handleInputChange("colourAlia", e.target.value)}
          />
          {mode === "edit" && (
            <DateInput
              value={state.deactivateDate}
              label="Deactivate Date"
              onChange={(e) =>
                handleInputChange("deactivateDate", formatDayjsDate(e))
              }
            />
          )}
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

export default CreateOrEditColor;
