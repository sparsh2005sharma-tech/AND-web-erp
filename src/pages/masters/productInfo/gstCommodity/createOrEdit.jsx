import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import { MainCard, Input, Btn, Title, AutoComplete, DateInput } from "@/common";
import {
  useCreateGstCmdtMutation,
  useUpdateGstCmdtMutation,
} from "@/services/masterServices/productInfo";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import { createCmdtValidationSchema } from "@/utilities/validation";
import { getObj, parseError } from "@/utilities/utils";

const initialState = {
  commodityName: "",
  commodityAlia: "",
  commodityType: "",
  hsnCode: "",
  cgstPercentage: 0.0,
  sgstPercentage: 0.0,
  deactivateDate: null,
  errors: {},
};

const CreateOrEditGstCmdt = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createCmdt] = useCreateGstCmdtMutation();
  const [updateCmdt] = useUpdateGstCmdtMutation();
  const { mode = "create", data: cmdtData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.PRD_GRP,
    mode,
    name: state?.commodityName,
    editModeName: cmdtData?.commodityName ?? "",
  });
  useEffect(() => {
    if (mode === "edit" && cmdtData && getObj(cmdtData).count > 0) {
      setState({
        ...state,
        commodityName: cmdtData?.commodityName ?? "",
        commodityAlia: cmdtData?.commodityAlia ?? "",
        commodityType: cmdtData?.commodityType ?? "",
        hsnCode: cmdtData?.hsnCode ?? "",
        cgstPercentage: cmdtData?.cgstPercentage ?? "",
        sgstPercentage: cmdtData?.sgstPercentage ?? "",
        deactivateDate: cmdtData?.dactiveDate ?? "",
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
      commodityName,
      commodityAlia,
      commodityType,
      hsnCode,
      cgstPercentage,
      sgstPercentage,
      deactivateDate,
    } = state;
    try {
      const validRes = await createCmdtValidationSchema.validate(
        { commodityName, commodityType, hsnCode },
        { abortEarly: false }
      );
      if (validRes) {
        let toast = "";
        let payload = {
          commodityName,
          commodityAlia,
          commodityType,
          hsnCode,
          cgstPercentage,
          sgstPercentage,
        };
        if (mode === "create") {
          await createCmdt(payload).unwrap();
          toast = "Gst Commodity Created Successfully!";
        } else {
          payload = {
            commodityId: cmdtData?.commodityId ?? null,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateCmdt(payload).unwrap();
          toast = "Gst Commodity Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.GstCmdtMaster);
    } catch (error) {
      // console.log("err", error);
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
      <MainCard sx={{ maxWidth: 722 }}>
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
          <Grid size={{ xs: 6 }}>
            <Input
              label="Commodity Name"
              value={state.commodityName}
              placeholder="Enter Commodity Name"
              maxLength={40}
              required
              onChange={({ target: { value } }) =>
                handleInputChange("commodityName", value)
              }
              error={state.errors["commodityName"]}
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Input
              label="Commodity Alias"
              value={state.commodityAlia}
              maxLength={10}
              placeholder="Enter Commodity Alias"
              onChange={({ target: { value } }) =>
                handleInputChange("commodityAlia", value.toUpperCase())
              }
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <AutoComplete
              label="Commodity Type"
              placeholder="Select Commodity Type"
              value={state.commodityType}
              required
              data={[
                { id: "GD", name: "Inputs" },
                { id: "SR", name: "Input Services" },
                { id: "CS", name: "Capital Services" },
                { id: "CG", name: "Capital Goods" },
              ]}
              onChange={(e) => handleInputChange("commodityType", e)}
              error={state.errors["commodityType"]}
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Input
              label="Hsn Code"
              value={state.hsnCode}
              placeholder="Enter Hsn Code"
              required
              maxLength={8}
              type="number"
              onChange={({ target: { value } }) =>
                handleInputChange("hsnCode", value)
              }
              error={state.errors["hsnCode"]}
            />
          </Grid>
          <Grid size={{ xs: 6 }} display="flex" direction="row" gap={1.5}>
            <Input
              label="Cgst (%)"
              value={state.cgstPercentage}
              placeholder="Enter Cgst(%)"
              type="amt"
               min={0}
              max={100}
              onChange={({ target: { value } }) =>
                handleInputChange("cgstPercentage", value)
              }
            />
            <Input
              label="Sgst (%)"
              value={state.sgstPercentage}
              placeholder="Enter Sgst (%)"
              type="amt"
              min={0}
              max={100}
              onChange={({ target: { value } }) =>
                handleInputChange("sgstPercentage", value)
              }
            />
          </Grid>
          {mode === "edit" && (
            <Grid size={{ md: 6 }}>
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

export default CreateOrEditGstCmdt;
