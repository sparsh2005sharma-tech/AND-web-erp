import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import { MainCard, Input, DateInput, Btn, AutoComplete, Title } from "@/common";
import {
  useCreateStoreMutation,
  useUpdateStoreMutation,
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
import { createStoreValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";

const initialState = {
  storeName: "",
  storeAlia: "",
  storeAddress: "",
  storeType: "NR",
  pinCode: "",
  stateId: null,
  deactivateDate: null,
  errors: {},
};

const CreateOrEditStore = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createStore] = useCreateStoreMutation();
  const [updateStore] = useUpdateStoreMutation();
  const { mode = "create", data: storeData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const { div } = useSelector((state) => state.auth);
  const [state, setState] = useState(initialState);
  const { data: stateData } = useGetStateCboQuery();
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.STORE,
    mode,
    name: state?.storeName,
    editModeName: storeData?.storeName ?? "",
  });

  useEffect(() => {
    if (mode === "edit" && storeData && Object.keys(storeData).length > 0) {
      setState({
        ...state,
        storeName: storeData?.storeName ?? "",
        storeAlia: storeData?.storeAlia ?? "",
        storeType: storeData?.storeType ?? "",
        storeAddress: storeData?.storeAddress ?? "",
        deactivateDate: storeData?.dactiveDate ?? null,
        stateId: storeData?.stateId ?? "",
        pinCode: storeData?.pinCode ?? "",
      });
    }
  }, []);

  const handleInputChange = (key, e) => {
    let val = "";
    switch (key) {
      case "stateId":
      case "storeType":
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
      storeName,
      storeAlia,
      storeAddress,
      storeType,
      stateId,
      pinCode,
      deactivateDate,
    } = state;

    try {
      let toast = "";
      const validationRes = await createStoreValidationSchema.validate(
        { storeName, storeAlia, storeAddress, storeType, stateId, pinCode },
        { abortEarly: false }
      );

      
      let payload = {
        storeName,
        storeAlia,
        storeAddress,
        storeType,
        divisionId: div["divisionId"] || null,
        stateId,
        pinCode,
      };
      if (validationRes) {
        if (mode === "create") {
          await createStore(payload).unwrap();
          toast = "Store Created Successfully!";
        } else {
          payload = {
            storeId: storeData?.storeId ?? null,
            divisionId:storeData?.divisionId ??  div["divisionId"] ?? null,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateStore(payload).unwrap();
          toast = "Store Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.StoreMaster);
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
              color: !status ? "red" : "green",
            }}
            containerStyle={{ pb: 1.2 }}
          />
        )}
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Store Name"
              value={state.storeName}
              placeholder="Enter Store Name"
              required
              onChange={(e) => handleInputChange("storeName", e)}
              error={state.errors["storeName"]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Store Alias"
              value={state.storeAlia}
              placeholder="Enter Store Alias"
              required
              error={state?.errors?.storeAlia ?? ""}
              onChange={(e) => handleInputChange("storeAlia", e)}
            />
          </Grid>
          <AutoComplete
            label="Store Type"
            placeholder="Select Store Type"
            value={state.storeType}
            data={[
              { id: "NR", name: "Normal" },
              { id: "JW", name: "Job Work" },
            ]}
            idKey="id"
            onChange={(e) => handleInputChange("storeType", e)}
            error={state.errors["storeType"]}
          />
          <Input
            required
            label="Store Address"
            value={state.storeAddress}
            placeholder="Enter Store Address"
            multiline
            rows={5}
            onChange={(e) => handleInputChange("storeAddress", e)}
            error={state.errors["storeAddress"]}
          />
          <Grid size={{ xs: 12, sm: 6 }}>
            <AutoComplete
              required
              label="State"
              placeholder="Select State"
              value={state.stateId}
              data={stateData && stateData.length > 0 ? stateData : []}
              onChange={(e) => handleInputChange("stateId", e)}
              error={state.errors["stateId"]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              required
              label="Pin Code"
              placeholder="Enter Pin Code"
              value={state.pinCode}
              onChange={(e) => handleInputChange("pinCode", e)}
              error={state.errors["pinCode"]}
            />
          </Grid>

          {mode === "edit" && (
            <Grid size={{ xs: 12, sm: 6 }}>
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

export default CreateOrEditStore;
