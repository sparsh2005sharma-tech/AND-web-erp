import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import { MainCard, Input, Btn, AutoComplete } from "@/common";
import { parseError } from "@/utilities/utils";
import pathNames from "@/utilities/pathNames";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import { createDivisionValidationSchema } from "@/utilities/validation";
import {
  useCreateDivisionMutation,
  useUpdateDivisionMutation,
} from "@/services/masterServices/divisionServices";
import { useGetCompanyCboQuery } from "@/services/masterServices/companyServices";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";

const initialState = {
  entryId: null,
  companyId: null,
  divisionName: "",
  divisionCode: "",
  divisionAddress: "",
  emailId: "",
  phoneNo: "",
  gstinNo: "",
  errors: {},
};

const CreateOrEditDivisions = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode = "create", data: DivData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const [createDivision] = useCreateDivisionMutation();
  const [updateDivision] = useUpdateDivisionMutation();
  const { data: compData } = useGetCompanyCboQuery();
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.DIVISION,
    mode,
    name: state?.divisionName,
    editModeName: DivData?.divisionName ?? "",
  });

  useEffect(() => {
    if (mode === "edit" && DivData && Object.keys(DivData).length > 0) {
      setState({
        ...state,
        entryId: DivData?.entryId ?? null,
        companyId: DivData?.companyId ?? "",
        divisionName: DivData?.divisionName ?? "",
        divisionCode: DivData?.divisionCode ?? "",
        divisionAddress: DivData?.divisionAddress ?? "",
        emailId: DivData?.emailId ?? "",
        phoneNo: DivData?.phoneNo ?? "",
        gstinNo: DivData?.gstinNo ?? "",
      });
    }
  }, []);

  const handleInputChange = (key = "", val) => {
    setState({
      ...state,
      [key]: val,
      errors: {
        ...state.errors,
        [key]: "",
      },
    });
  };

  const handleCreateDivision = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      companyId = null,
      divisionName = "",
      divisionCode = "",
      divisionAddress = "",
      emailId = "",
      phoneNo = "",
      gstinNo = "",
    } = state;
    try {
      let toast = "";
      const validationRes = await createDivisionValidationSchema.validate(
        {
          companyId,
          divisionName,
          divisionCode,
          divisionAddress,
          emailId,
          phoneNo,
          gstinNo,
        },
        { abortEarly: false }
      );
      if (validationRes) {
        if (mode === "create") {
          const res = await createDivision({
            companyId,
            divisionName,
            divisionCode,
            divisionAddress,
            emailId,
            phoneNo,
            gstinNo,
          }).unwrap();
          toast = "Division Created Successfully!";
          console.log(toast, res);
        } else {
          // 🔍 DEBUG: check what payload is going to backend
          console.log("UPDATE PAYLOAD =>", {
            entryId: state.entryId,
            divisionId: DivData.divisionId,
            companyId,
            divisionName,
            divisionCode,
            divisionAddress,
            emailId,
            phoneNo,
            gstinNo,
          });
          const res = await updateDivision({
            entryId: state.entryId,
            divisionId: DivData.divisionId,
            companyId,
            divisionName,
            divisionCode,
            divisionAddress,
            emailId,
            phoneNo,
            gstinNo,
          }).unwrap();
          toast = "Division Updated Successfully!";
          console.log(toast, res);
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.DivisionMaster);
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
      console.log("error in handle create user", error);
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
      <MainCard sx={GlobalStyles.card}>
        <Grid container spacing={2}>
          <AutoComplete
            required={true}
            label="Company"
            placeholder="Select Company"
            data={compData}
            value={state.companyId}
            idKey="id"
            onChange={(e) => handleInputChange("companyId", e)}
            error={state.errors && state.errors["companyId"]}
          />

          <Input
            required={true}
            label="Division Name"
            placeholder="Enter Division Name"
            value={state.divisionName}
            onChange={(e) => handleInputChange("divisionName", e.target.value)}
            error={state.errors && state.errors["divisionName"]}
            msg={msg}
            msgColor={status === false ? "red" : "green"}
          />

          <Input
            required={true}
            label="Division Code"
            placeholder="Enter Division Code"
            value={state.divisionCode}
            onChange={(e) => handleInputChange("divisionCode", e.target.value)}
            error={state.errors && state.errors["divisionCode"]}
          />
          <Input
            required={true}
            label="Email"
            placeholder="Enter Email"
            value={state.emailId}
            onChange={(e) => handleInputChange("emailId", e.target.value)}
            error={state.errors && state.errors["emailId"]}
          />

          <Input
            required={true}
            label="Phone No"
            placeholder="Enter Phone No"
            value={state.phoneNo}
            onChange={(e) => handleInputChange("phoneNo", e.target.value)}
            error={state.errors && state.errors["phoneNo"]}
          />
          <Input
            required={true}
            label="Gstin"
            placeholder="Enter Gstin"
            value={state.gstinNo}
            onChange={(e) => handleInputChange("gstinNo", e.target.value)}
            error={state.errors && state.errors["gstinNo"]}
          />
          <Input
            required={true}
            label="Address"
            placeholder="Enter Address"
            value={state.divisionAddress}
            multiline={true}
            rows={3}
            onChange={(e) =>
              handleInputChange("divisionAddress", e.target.value)
            }
            error={state.errors && state.errors["divisionAddress"]}
          />
          <Stack direction="row" spacing={3} width="70%" margin="0 auto">
            <Btn
              title="cancel"
              onClick={() => navigate(pathNames.DivisionMaster)}
              variant="outlined"
            />
            <Btn
              title={mode === "create" ? "Create" : "Update"}
              disabled={!status}
              onClick={handleCreateDivision}
            />
          </Stack>
        </Grid>
      </MainCard>
    </Grid>
  );
};

export default CreateOrEditDivisions;
