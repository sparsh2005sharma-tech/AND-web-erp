import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import { MainCard, Input, Btn, AutoComplete } from "@/common";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import {
  useGetAccGrpCboQuery,
  useCreateAccGrpMutation,
  useUpdateAccGrpMutation,
} from "@/services/masterServices/accInfoServices";
import { accGrpValidationSchema } from "@/utilities/validation";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import { getObj, parseError } from "@/utilities/utils";

const initialState = {
  groupName: "",
  groupAlia: "",
  parentGroup: {},
  primaryGroup: "N",
  originalName: "",
  printOrder: "",
  errors: {},
};

const CreateOrEditAccountGroup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [createAccGrp] = useCreateAccGrpMutation();
  const [updateAccGrp] = useUpdateAccGrpMutation();
  const { data: grpData } = useGetAccGrpCboQuery();
  const { mode = "create", data: grp = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);

  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.ACC_GRP,
    mode,
    name: state?.groupName,
    editModeName: grp?.groupName ?? "",
  });
  useEffect(() => {
    if (mode === "edit" && grp && Object.keys(grp).length > 0) {
      setState({
        ...state,
        groupName: grp?.groupName ?? "",
        groupAlia: grp?.groupAlia ?? "",
        primaryGroup: grp?.primaryGroup ?? "N",
        originalName: grp?.originalName ?? "",
        printOrder: grp?.printOrder ?? 0,
        parentGroup: {
          groupId: grp?.parentGroupId,
          groupNature: grp?.groupNature,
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
      primaryGroup,
      originalName,
      printOrder,
      parentGroup: { groupId = null, groupNature = "" },
    } = state;
    try {
      const validRes = await accGrpValidationSchema.validate(
        { groupName, parentGroupId:groupId },
        { abortEarly: false }
      );
      if (validRes) {
        let toast = "";
        let payload = {
          groupName,
          groupAlia,
          primaryGroup,
          parentGroupId: groupId,
          groupNature,
          originalName,
          printOrder,
        };
        if (mode === "create") {
          await createAccGrp(payload).unwrap();
          toast = "Account Group Created Successfully!";
        } else {
          payload.groupId = grp?.groupId;
          await updateAccGrp(payload).unwrap();
          toast = "Account Group Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.AccountGroupMaster);
    } catch (error) {
      const errObj = parseError(error);
      setState({
        ...state,
        errors: errObj,
      });
      if (getObj(errObj).count === 0) {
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
      size={{ xs: 12 }}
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
        <Grid container spacing={1}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Name"
              msg={msg}
              msgColor={!status ? "red" : "green"}
              placeholder="Enter Name"
              value={state.groupName}
              required
              maxLength={40}
              error={state.errors["groupName"] || ""}
              onChange={(e) => handleInputChange("groupName", e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Group Alias"
              placeholder="Alias"
              value={state.groupAlia}
              error={state.errors["groupAlia"] || ""}
              maxLength={10}
              onChange={(e) =>
                handleInputChange("groupAlia", e.target.value.toUpperCase())
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <AutoComplete
            required
              label="Parent"
              placeholder="Select Parent"
              value={state?.parentGroup?.groupId}
              returnObj
              labelKey="groupName"
              idKey="groupId"
              data={grpData ?? []}
              {...(mode === "edit" && {
                disabled: state.primaryGroup === "Y",
                // opDisable: (op) => op.groupId === grpData.parentGroupId,
              })}
              onChange={(e) => handleInputChange("parentGroup", e)}
              error={state.errors["parentGroupId"] || ""}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Input
              label="Print Order"
              value={state.printOrder}
              placeholder="Enter Print Order"
              type="number"
              onChange={(e) => handleInputChange("printOrder", e.target.value)}
            />
          </Grid>
          {mode === "edit" && (
            <Grid size={{ xs: 6 }}>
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

export default CreateOrEditAccountGroup;
