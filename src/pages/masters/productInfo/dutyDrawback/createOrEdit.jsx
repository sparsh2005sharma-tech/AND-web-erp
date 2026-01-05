import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import { MainCard, Input, DateInput, Btn, Title } from "@/common";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import { createDDBValidationSchema } from "@/utilities/validation";
import { formatDayjsDate, parseError } from "@/utilities/utils";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import {
  useCreateDDBMutation,
  useUpdateDDBMutation,
} from "@/services/masterServices/productInfo";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";

const initialState = {
  ddbName: "",
  ddbAlia: "",
  deactivateDate: null,
  ddbDescription: "",
  masterDivisionJson: [],
};

const CreateOrEditDDB = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode = "create", data: ddbData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const [createDDB] = useCreateDDBMutation();
  const [updateDDB] = useUpdateDDBMutation();
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.DDB,
    mode,
    name: state?.ddbName,
    editModeName: ddbData?.ddbName ?? "",
  });

  useEffect(() => {
    if (mode === "edit" && ddbData && Object.keys(ddbData).length > 0) {
      setState({
        ...state,
        ddbName: ddbData?.ddbName ?? "",
        ddbAlia: ddbData?.ddbAlia ?? "",
        deactivateDate: ddbData?.dactiveDate ?? null,
        ddbDescription: ddbData?.ddbDescription ?? "",
      });
    }
  }, []);

  const handleInputChange = (key, e) => {
    let val = "";
    switch (key) {
      case "masterDivisionJson":
        val = e;
        break;
      case "deactivateDate":
        val = formatDayjsDate(e);
        break;
      default:
        val = e.target.value;
        break;
    }
    setState({
      ...state,
      [key]: val,
    });
  };

  const handleCreate = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      ddbName,
      ddbAlia,
      ddbDescription,
      deactivateDate,
      masterDivisionJson,
    } = state;

    try {
      let toast = "";
      const validationRes = await createDDBValidationSchema.validate(
        { ddbName, ddbAlia },
        { abortEarly: false }
      );
      if (validationRes) {
        let payload = {
          ddbName,
          ddbAlia,
          ddbDescription,
          masterDivisionJson,
        };
        if (mode === "create") {
          await createDDB(payload).unwrap();
          toast = "DDB Created Successfully!";
        } else {
          payload = {
            ddbId: ddbData?.ddbId,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateDDB(payload).unwrap();
          toast = "DDB Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.DDBMaster);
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
      console.log("error in handle create DDB", error);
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
            containerStyle={{ pb: 1.2 }}
          />
        )}
        <Grid container spacing={1}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Input
              label="DDB Name"
              placeholder="Enter DDB Name"
              required={true}
              value={state.ddbName}
              onChange={(e) => handleInputChange("ddbName", e)}
              error={state.errors && state.errors["ddbName"]}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Input
              label="Alias"
              placeholder="Enter DDB Alias"
              value={state.ddbAlia}
              onChange={(e) => handleInputChange("ddbAlia", e)}
              error={state.errors && state.errors["ddbAlia"]}
            />
          </Grid>

          <Input
            label="Description"
            placeholder="Enter Description"
            value={state.ddbDescription}
            multiline={true}
            rows={5}
            onChange={(e) => handleInputChange("ddbDescription", e)}
            error={state.errors && state.errors["ddbDescription"]}
          />

          {mode === "edit" && (
            <Grid size={{ xs: 12, md: 6 }}>
              <DateInput
                label="Deactivate Date"
                placeholder="Deactivate Date"
                value={state.deactivateDate}
                onChange={(e) => handleInputChange("deactivateDate", e)}
              />
            </Grid>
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

export default CreateOrEditDDB;
