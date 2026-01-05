import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import {
  MainCard,
  Input,
  Btn,
  Title,
  AutoComplete,
  DateInput,
} from "@/common";
import {
  useCreateComponentMutation,
  useUpdateComponentMutation,
  useGetCmpGrpCboQuery
} from "@/services/masterServices/productInfo";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import { formatDayjsDate } from "@/utilities/utils";

const initialState = {
  componentName: "",
  componentAlia: "",
  componentGroupId: null,
  printingOrder: 0,
  sizeEffective: "N",
  deactivateDate: null,
  errors: {},
};

const CreateOrEditCmp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createComponent] = useCreateComponentMutation();
  const [updateComponent] = useUpdateComponentMutation();
  const { data: cmpGrp } = useGetCmpGrpCboQuery();
  const { mode = "create", data: cmpData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.CMP,
    mode,
    name: state?.componentName,
    editModeName: cmpData?.componentName ?? "",
  });
  useEffect(() => {
    if (mode === "edit" && cmpData && Object.keys(cmpData).length > 0) {
      setState({
        ...state,
        componentName: cmpData?.componentName ?? "",
        componentAlia: cmpData?.componentAlia ?? "",
        componentGroupId: cmpData?.componentGroupId ?? null,
        printingOrder: cmpData?.printingOrder ?? 0,
        sizeEffective: cmpData?.sizeEffective ?? "",
        deactivateDate: cmpData?.dactiveDate ?? null,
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
    const errs = {};
    if (!state.componentName?.trim()) {
      errs.componentName = "Component name is required";
    }

    if (!state.componentGroupId) {
      errs.componentGroupId = "Component group is required";
    }

    if (Object.keys(errs).length > 0) {
      setState((prev) => ({ ...prev, errors: errs }));
      return;
    }
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      componentName,
      componentAlia,
      componentGroupId,
      printingOrder,
      sizeEffective,
      deactivateDate,
    } = state;
    try {
      let toast = "";
      let payload = {
        componentName,
        componentAlia,
        componentGroupId,
        printingOrder,
        sizeEffective,
      };
      if (mode === "create") {
        await createComponent(payload).unwrap();
        toast = "Component Created Successfully!";
      } else {
        payload = {
          componentId: cmpData?.componentId ?? null,
          dactiveDate: deactivateDate,
          ...payload,
        };
        await updateComponent(payload).unwrap();
        toast = "Component Updated Successfully!";
      }
      dispatch(showToast({ message: toast }));
      navigate(pathNames.ComponentMaster);
    } catch (error) {
      dispatch(
        showToast({
          message:
            error?.data?.message ?? error?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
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
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label="Component Name"
              value={state.componentName}
              placeholder="Enter Component Name"
              maxLength={40}
              required
              onChange={(e) =>
                handleInputChange("componentName", e.target.value)
              }
              error={state.errors["componentName"]}
            />
          </Grid>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label="Alias"
              value={state.componentAlia}
              maxLength={10}
              placeholder="Enter Alias"
              onChange={(e) =>
                handleInputChange("componentAlia", e.target.value.toUpperCase())
              }
            />
          </Grid>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <AutoComplete
              label="Group"
              required
              value={state.componentGroupId}
              placeholder="Select Group"
              data={cmpGrp ?? []}
              onChange={(e) => handleInputChange("componentGroupId", e)}
              error={state.errors["componentGroupId"]}
            />
          </Grid>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label="Print Order"
              value={state.printingOrder}
              placeholder="Enter Print Order"
              type="number"
              onChange={(e) =>
                handleInputChange("printingOrder", e.target.value)
              }
            />
          </Grid>
          {mode === "edit" && (
            <Grid  size={{ xs: 12, sm: 6 }}>
              <DateInput
                value={state.deactivateDate}
                label="Deactivate Date"
                placeholder="Deactivate Date"
                onChange={(e) =>
                  handleInputChange("deactivateDate", formatDayjsDate(e))
                }
              />
            </Grid>
          )}
          <Grid  size={{ xs: 12, sm: 6 }}>
            <FormControlLabel
              label="Is Size Effective"
              value={state.sizeEffective}
              control={
                <Checkbox
                  checked={state.sizeEffective === "Y"}
                  onChange={({ target: { checked } }) =>
                    handleInputChange("sizeEffective", checked ? "Y" : "N")
                  }
                />
              }
              sx={{ mt: -1 }}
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

export default CreateOrEditCmp;
