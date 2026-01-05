import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import {
  MainCard,
  Input,
  DateInput,
  Btn,
  AutoComplete,
  Title,
} from "@/common";
import { formatDayjsDate, parseError } from "@/utilities/utils";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { useDispatch } from "react-redux";
import {
  useCreateAreaMutation,
  useUpdateAreaMutation,
} from "@/services/masterServices/areaServices";
import { useGetStateCboQuery } from "@/services/masterServices/stateServices";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { createAreaValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";

const initialState = {
  areaName: "",
  areaAlia: "",
  stateId: "",
  deactivateDate: null,
  errors: {},
};

const CreateOrEditArea = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode = "create", data: areaData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const [createArea] = useCreateAreaMutation();
  const [updateArea] = useUpdateAreaMutation();
  const { data: stateData } = useGetStateCboQuery({DeactiveType:"NO"}, );

  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.AREA,
    mode,
    name: state?.areaName,
    editModeName: areaData?.areaName ?? "",
  });

  useEffect(() => {
    if (mode === "edit" && areaData && Object.keys(areaData).length > 0) {
      setState({
        ...state,
        areaName: areaData?.areaName ?? "",
        areaAlia: areaData?.areaAlia ?? "",
        stateId: areaData?.stateId ?? "",
        deactivateDate: areaData?.dactiveDate ?? null,
      });
    }
  }, []);

  const handleCreateArea = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const { areaName, areaAlia, stateId, deactivateDate } = state;
    try {
      let toast = "";
      const validationRes = await createAreaValidationSchema.validate(
        { areaName, stateId },
        { abortEarly: false }
      );
      if (validationRes) {
        let payload = {
          areaName,
          areaAlia,
          stateId,
        };
        if (mode === "create") {
          await createArea(payload).unwrap();
          toast = "Area Created Successfully";
        } else {
          payload = {
            areaId: areaData?.areaId ?? null,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateArea(payload).unwrap();
          toast = "Area Updated Successfully";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.AreaMaster);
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
      console.log("error in handle create area", errObj);
    } finally {
      dispatch(setLoader(false));
    }
  };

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

  return (
    <Grid
      size={{ xs: 12 }}
      container
      justifyContent="center"
      alignItems="center"
      sx={GlobalStyles.grid}
    >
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
            containerStyle={{ mb: -1 }}
          />
          <Input
            label="Area Name"
            placeholder="Enter Area Name"
            value={state.areaName}
            required={true}
            onChange={(e) => handleInputChange("areaName", e.target.value)}
            error={(state.errors && state.errors["areaName"]) || ""}
          />
          <Input
            label="Area Alias"
            placeholder="Enter Area Alias"
            value={state.areaAlia}
            onChange={(e) => handleInputChange("areaAlia", e.target.value)}
            error={(state.errors && state.errors["areaAlia"]) || ""}
          />
          <AutoComplete
            label="State Name"
            placeholder="Select State Name"
            required={true}
            value={state.stateId}
            data={stateData && stateData?.length > 0 ? stateData : []}
            onChange={(e) => handleInputChange("stateId", e)}
            error={(state.errors && state.errors["stateId"]) || ""}
          />
          {mode === "edit" && (
            <DateInput
              placeholder="Deactivate Date"
              value={state.deactivateDate}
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
              onClick={handleCreateArea}
            />
          </Stack>
        </Grid>
      </MainCard>
    </Grid>
  );
};

export default CreateOrEditArea;
