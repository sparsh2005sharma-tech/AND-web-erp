import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import {
  MainCard,
  Input,
  DateInput,
  Btn,
  Title,
} from "@/common";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import { createStateValidationSchema } from "@/utilities/validation";
import { formatDayjsDate, parseError } from "@/utilities/utils";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import {
  useCreateStateMutation,
  useUpdateStateMutation,
} from "@/services/masterServices/stateServices";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";

const initialState = {
  stateName: "",
  stateAlia: "",
  deactivateDate: null,
  stateOfOrigin: "N",
  errors: {},
};

const CreateOrEditState = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode = "create", data: stateData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const [createState] = useCreateStateMutation();
  const [updateState] = useUpdateStateMutation();
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.STATE,
    mode,
    name: state?.stateName,
    editModeName: stateData?.stateName ?? "",
  });

  useEffect(() => {
    if (mode === "edit" && stateData && Object.keys(stateData).length > 0) {
      setState({
        ...state,
        stateName: stateData?.stateName ?? "",
        stateAlia: stateData?.stateAlia ?? "",
        deactivateDate: stateData?.dactiveDate ?? null,
        stateOfOrigin: stateData?.stateOfOrigin ?? "",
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

  const handleCreateState = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const { stateName, stateAlia, stateOfOrigin, deactivateDate } = state;

    try {
      let toast = "";
      const validationRes = await createStateValidationSchema.validate(
        { stateName, stateAlia },
        { abortEarly: false }
      );
      if (validationRes) {
        let payload = {
          stateName,
          stateAlia,
          stateOfOrigin,
        };
        if (mode === "create") {
          await createState(payload).unwrap();
          toast = "State Created Successfully!";
        } else {
          payload = {
            stateId: stateData?.stateId ?? null,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateState(payload).unwrap();
          toast = "State Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.StateMaster);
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
      console.log("error in handle create state", error);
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
      <Grid >
        <MainCard
          sx={GlobalStyles.card}
          border={false}
          boxShadow
          shadow={(theme) => theme.customShadows.z1}
        >
          <Grid container spacing={2}>
            <Title
              title={msg}
              titleStyle={{
                fontSize: "12px",
                color: status === false ? "red" : "green",
              }}
              containerStyle={{ mb: 1 - 1 }}
            />
            <Input
              label="State Name"
              placeholder="Enter State Name"
              required={true}
              value={state.stateName}
              onChange={(e) => handleInputChange("stateName", e.target.value)}
              error={state.errors && state.errors["stateName"]}
            />
            <Input
              required={true}
              label="State Code"
              placeholder="Enter State Code"
              value={state.stateAlia}
              onChange={(e) => handleInputChange("stateAlia", e.target.value)}
              error={state.errors && state.errors["stateAlia"]}
            />
            <DateInput
              placeholder="Deactivate Date"
              value={state.deactivateDate}
              onChange={(e) =>
                handleInputChange("deactivateDate", formatDayjsDate(e))
              }
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={state.stateOfOrigin === "Y"}
                  onChange={(e) =>
                    handleInputChange(
                      "stateOfOrigin",
                      e.target.checked ? "Y" : "N"
                    )
                  }
                />
              }
              label="State of Origin"
              sx={{ ml: 3 }}
            />
            <Stack direction="row" spacing={3} width="70%" margin="0 auto">
              <Btn
                title="cancel"
                onClick={() => navigate(-1)}
                variant="outlined"
              />
              <Btn
                title={mode === "create" ? "Create" : "Update"}
                disabled={!status}
                onClick={handleCreateState}
              />
            </Stack>
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditState;
