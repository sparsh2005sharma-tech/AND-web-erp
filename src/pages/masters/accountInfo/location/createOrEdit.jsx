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
import { useDispatch, } from "react-redux";
import {
  useCreateLocationMutation,
  useUpdateLocationMutation,
} from "@/services/masterServices/locationServices";
import { useGetStoreCboQuery } from "@/services/masterServices/productInfo";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { createLocationValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";

const initialState = {
  locationName: "",
  locationAlia: "",
  storeId: "",
  deactivateDate: null,
  errors: {},
};

const CreateOrEditLocation = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode = "create", data: locationData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const [createLocation] = useCreateLocationMutation();
  const [updateLocation] = useUpdateLocationMutation();
  const { data: storeData } = useGetStoreCboQuery({DeactiveType:"NO"});
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.LOCATION,
    mode,
    name: state?.locationName,
    editModeName: locationData?.locationName ?? "",
  });

  useEffect(() => {
    if (
      mode === "edit" &&
      locationData &&
      Object.keys(locationData).length > 0
    ) {
      setState({
        ...state,
        locationName: locationData?.locationName ?? "",
        locationAlia: locationData?.locationAlia ?? "",
        storeId: locationData?.storeId ?? "",
      });
    }
  }, []);

  const handleCreateLocation = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const { locationName, locationAlia, deactivateDate, storeId } = state;
    try {
      let toast = "";
      const validationRes = await createLocationValidationSchema.validate(
        { locationName, storeId },
        { abortEarly: false }
      );
      if (validationRes) {
        let payload = {
          locationName,
          locationAlia,
          storeId,
        };
        if (mode === "create") {
          await createLocation(payload).unwrap();
          toast = "Location Created Successfully";
        } else {
          payload = {
            locationId: locationData?.locationId ?? null,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateLocation(payload).unwrap();
          toast = "Location Updated Successfully";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.LocationMaster);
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
            label="Location Name"
            placeholder="Enter Location Name"
            value={state.locationName}
            required={true}
            onChange={(e) => handleInputChange("locationName", e.target.value)}
            error={(state.errors && state.errors["locationName"]) || ""}
          />
          <Input
            label="Location Alias"
            placeholder="Enter Location Alias"
            value={state.locationAlia}
            onChange={(e) => handleInputChange("locationAlia", e.target.value)}
            error={(state.errors && state.errors["locationAlia"]) || ""}
          />
          <AutoComplete
            label="Store Name"
            placeholder="Select Store Name"
            required={true}
            value={state.storeId}
            idKey="storeId"
            labelKey="storeName"
            data={storeData && storeData?.length > 0 ? storeData : []}
            onChange={(e) => handleInputChange("storeId", e)}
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
              onClick={handleCreateLocation}
            />
          </Stack>
        </Grid>
      </MainCard>
    </Grid>
  );
};

export default CreateOrEditLocation;
