import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import { MainCard, Input, Btn, Title, AutoComplete } from "@/common";
import {
  useCreatePrdGrpMutation,
  useUpdatePrdGrpMutation,
  useGetPrdGrpCboQuery,
} from "@/services/masterServices/productInfo";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import { prdGrpValidationSchema } from "@/utilities/validation";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import { parseError } from "@/utilities/utils";

const initialState = {
  groupName: "",
  groupAlia: "",
  groupPrefix: "",
  primaryGroup: "N",
  originalName: "",
  printOrder: 0,
  purchaseOrderRequired: "Y",
  saleOrderRequired: "N",
  jobRequired: "N",
  allowExcessPercentageAgstPurchaseOrder: 0,
  allowExcessPercentageAgstRequirement: 0,
  parentGroup: {},
  errors: {},
};

const CreateOrEditPrdGrp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createPrdGrp] = useCreatePrdGrpMutation();
  const [updatePrdGrp] = useUpdatePrdGrpMutation();
  const { data: grp } = useGetPrdGrpCboQuery();
  const { mode = "create", data: grpData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.PRD_GRP,
    mode,
    name: state?.groupName,
    editModeName: grpData?.groupName ?? "",
  });
  useEffect(() => {
    if (mode === "edit" && grpData && Object.keys(grpData).length > 0) {
      setState({
        ...state,
        groupName: grpData?.groupName ?? "",
        groupAlia: grpData?.groupAlia ?? "",
        groupPrefix: grpData?.groupPrefix ?? "",
        primaryGroup: grpData?.primaryGroup ?? "N",
        groupNature: grpData?.groupNature ?? "",
        originalName: grpData?.originalName ?? "",
        purchaseOrderRequired: grpData?.purchaseOrderRequired ?? "N",
        saleOrderRequired: grpData?.saleOrderRequired ?? "N",
        jobRequired: grpData?.jobRequired ?? "N",
        allowExcessPercentageAgstPurchaseOrder:
          grpData?.allowExcessPercentageAgstPurchaseOrder ?? 0,
        allowExcessPercentageAgstRequirement:
          grpData?.allowExcessPercentageAgstRequirement ?? 0,
        printOrder: grpData?.printOrder ?? 0,
        parentGroup: {
          groupId: grpData?.parentGroupId,
          groupNature: grpData?.groupNature,
        },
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
      groupName,
      groupAlia,
      groupPrefix,
      primaryGroup,
      originalName,
      printOrder,
      purchaseOrderRequired,
      jobRequired,
      saleOrderRequired,
      allowExcessPercentageAgstPurchaseOrder,
      allowExcessPercentageAgstRequirement,
      parentGroup: { groupId = null, groupNature = "" },
    } = state;
    try {
      const validRes = await prdGrpValidationSchema.validate(
        { groupName, groupPrefix },
        { abortEarly: false }
      );
      if (validRes) {
        let toast = "";
        let payload = {
          groupName,
          groupAlia,
          groupPrefix,
          parentGroupId: groupId,
          primaryGroup,
          groupNature,
          originalName,
          printOrder,
          purchaseOrderRequired,
          jobRequired,
          saleOrderRequired,
          allowExcessPercentageAgstPurchaseOrder,
          allowExcessPercentageAgstRequirement,
        };
        if (mode === "create") {
          await createPrdGrp(payload).unwrap();
          toast = "Product Group Created Successfully!";
        } else {
          payload = {
            groupId: grpData?.groupId ?? null,
            ...payload,
          };
          await updatePrdGrp(payload).unwrap();
          toast = "Product Group Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.PrdGrpMaster);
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
          <Grid  size={{ xs: 6 }}>
            <Input
              label="Name"
              value={state.groupName}
              placeholder="Enter Group Name"
              maxLength={40}
              required
              onChange={(e) => handleInputChange("groupName", e.target.value)}
              error={state.errors["groupName"]}
            />
          </Grid>
          <Grid  size={{ xs: 6 }}>
            <Input
              label="Alias"
              value={state.groupAlia}
              maxLength={10}
              placeholder="Enter Group Alias"
              onChange={(e) =>
                handleInputChange("groupAlia", e.target.value.toUpperCase())
              }
            />
          </Grid>
          <Grid  size={{ xs: 6 }}>
            <Input
              label="Prefix"
              required
              value={state.groupPrefix}
              maxLength={10}
              placeholder="Enter Group Prefix"
              onChange={(e) =>
                handleInputChange("groupPrefix", e.target.value.toUpperCase())
              }
              error={state.errors?.groupPrefix ?? ""}
            />
          </Grid>
          <Grid  size={{ xs: 6 }}>
            <AutoComplete
              label="Parent Group"
              value={state?.parentGroup?.groupId}
              returnObj
              placeholder="Select Parent Group"
              {...(mode === "edit" && {
                disabled: state.primaryGroup === "Y",
                // opDisable: (op) => op.groupId === grpData.parentGroupId,
              })}
              labelKey="groupName"
              idKey="groupId"
              data={grp ?? []}
              onChange={(e) => handleInputChange("parentGroup", e)}
            />
          </Grid>
          <Grid  size={{ xs: 6 }}>
            <Input
              label="Print Order"
              value={state.printOrder}
              placeholder="Enter Print Order"
              type="number"
              onChange={(e) => handleInputChange("printOrder", e.target.value)}
            />
          </Grid>
          {mode === "edit" && (
            <Grid  size={{ xs: 6 }}>
              <Input
                label="Original Name"
                value={state.originalName}
                placeholder="Enter Original Name"
                disabled
                onChange={(e) =>
                  handleInputChange("originalName", e.target.value)
                }
              />
            </Grid>
          )}
          <Grid  size={{ xs: 6 }} display="flex" gap={1.5}>
            <Input
              label="Excess % (P.O.)"
              value={state.allowExcessPercentageAgstPurchaseOrder}
              placeholder="Enter Print Order"
              type="number"
              onChange={(e) =>
                handleInputChange(
                  "allowExcessPercentageAgstPurchaseOrder",
                  e.target.value
                )
              }
            />
            <Input
              label="Excess % (Requirement)"
              value={state.allowExcessPercentageAgstRequirement}
              placeholder="Enter Print Order"
              type="number"
              onChange={(e) =>
                handleInputChange(
                  "allowExcessPercentageAgstRequirement",
                  e.target.value
                )
              }
            />
          </Grid>
          <Grid  size={{ xs: 6 }}>
            <FormControlLabel
              label="P.O. Required"
              value={state.purchaseOrderRequired}
              control={
                <Checkbox
                  checked={state.purchaseOrderRequired === "Y"}
                  onChange={({ target: { checked } }) =>
                    handleInputChange(
                      "purchaseOrderRequired",
                      checked ? "Y" : "N"
                    )
                  }
                />
              }
              sx={{ mt: -1 }}
            />
            <FormControlLabel
              label="Job Required"
              value={state.jobRequired}
              control={
                <Checkbox
                  checked={state.jobRequired === "Y"}
                  onChange={({ target: { checked } }) =>
                    handleInputChange("jobRequired", checked ? "Y" : "N")
                  }
                />
              }
              sx={{ mt: -1 }}
            />

            <FormControlLabel
              label="Sale Order Required"
              value={state.saleOrderRequired}
              control={
                <Checkbox
                  checked={state.saleOrderRequired === "Y"}
                  onChange={({ target: { checked } }) =>
                    handleInputChange("saleOrderRequired", checked ? "Y" : "N")
                  }
                />
              }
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

export default CreateOrEditPrdGrp;
