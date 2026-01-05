import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import { MainCard, Input, Btn, Title, DateInput } from "@/common";
import {
  useCreateCmpGrpMutation,
  useUpdateCmpGrpMutation,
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
  componentGroupName: "",
  componentGroupAlia: "",
  printingOrder: 0,
  deactivateDate: null,
  errors: {},
};

const CreateOrEditCmpGrp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createCmpGrp] = useCreateCmpGrpMutation();
  const [updateCmpGrp] = useUpdateCmpGrpMutation();
  const { mode = "create", data: grpData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.CMP_GRP,
    mode,
    name: state?.componentGroupName,
    editModeName: grpData?.componentGroupName ?? "",
  });
  useEffect(() => {
    if (mode === "edit" && grpData && Object.keys(grpData).length > 0) {
      setState({
        ...state,
        componentGroupName: grpData?.componentGroupName ?? "",
        componentGroupAlia: grpData?.componentGroupAlia ?? "",
        printingOrder: grpData?.printingOrder ?? 0,
        deactivateDate: grpData?.dactiveDate ?? null,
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
    if (!state.componentGroupName) {
      setState({
        ...state,
        errors: {
          componentGroupName: "Component Group name is required",
        },
      });
      return;
    }
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      componentGroupName,
      componentGroupAlia,
      printingOrder,
      deactivateDate,
    } = state;
    try {
      let toast = "";
      let payload = {
        componentGroupName,
        componentGroupAlia,
        printingOrder,
      };
      if (mode === "create") {
        await createCmpGrp(payload).unwrap();
        toast = "Comopnent Group Created Successfully!";
      } else {
        payload = {
          componentGroupId: grpData?.componentGroupId ?? null,
          dactiveDate: deactivateDate,
          ...payload,
        };
        await updateCmpGrp(payload).unwrap();
        toast = "Comopnent Group Updated Successfully!";
      }
      dispatch(showToast({ message: toast }));
      navigate(pathNames.CmpGrpMaster);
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
      <MainCard sx={{ maxWidth: 522 }}>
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
              label="Component Group Name"
              value={state.componentGroupName}
              placeholder="Enter Component Group Name"
              maxLength={40}
              required
              onChange={(e) =>
                handleInputChange("componentGroupName", e.target.value)
              }
              error={state.errors["componentGroupName"]}
            />
          </Grid>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label="Component Group Alias"
              value={state.componentGroupAlia}
              maxLength={10}
              placeholder="Enter Component Group Alias"
              onChange={(e) =>
                handleInputChange(
                  "componentGroupAlia",
                  e.target.value.toUpperCase()
                )
              }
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

          <Stack
            direction="row"
            spacing={3}
            width={{ xs: "100%", sm: "70%" }}
            margin="0 auto"
          >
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

export default CreateOrEditCmpGrp;
