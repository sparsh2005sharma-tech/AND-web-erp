import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";

import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import {
  MainCard,
  Input,
  Btn,
  AutoComplete,
  IconButton,
  Title,
} from "@/common";
import {
  formatDayjsDate,
  formatFinancialYear,
  parseError,
} from "@/utilities/utils";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import { createUserValidationSchema } from "@/utilities/validation";
import {
  useCreateUserMutation,
  useUpdateUserMutation,
} from "@/services/authServices";
import { useGetCompanyCboQuery } from "@/services/masterServices/companyServices";
import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";
import { useGetFinYearCboQuery } from "@/services/masterServices/finYearServices";
import { useGetUserTypeCboQuery } from "@/services/masterServices/userTypeServices";
import { useGenerateEntryIdMutation } from "@/services/globalServices";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { Box } from "@mui/material";

const initialState = {
  companyId: "",
  typeId: "",
  userdisplayname: "",
  userName: "",
  userPassword: "",
  userEmailId: "",
  userEmailPassword: "",
  emailServerName: "",
  emailServerPortNo: "",
  securitySSL: "N",
  securityTLS: "N",
  signatureImageUrl: "",
  emailBottomDescription: "",
  userMasterDivisionJson: [],
  editIndex: null,
  divisionId: "",
  editDivisionId: "",
  finYearId: "",
  editFinYearId: "",
  errors: {},
};
const CreateOrEditUsers = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user_details = {} } = useSelector((state) => state.auth);
  const { mode = "create", data: UserData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [genrateEntId] = useGenerateEntryIdMutation();
  const { data: compData } = useGetCompanyCboQuery();
  const { data: divData } = useGetDivisionCboQuery();
  const { data: finYearData } = useGetFinYearCboQuery();
  const { data: UserTypeData } = useGetUserTypeCboQuery();
  const {
    msg,
    status,
    // isLoading: ChkLoading,
  } = useAvailabilityChecker({
    master: masterKeys.USER,
    mode,
    name: state?.userName,
    editModeName: UserData?.userName ?? "",
  });
  console.log("dd", state);
  useEffect(() => {
    if (mode === "edit" && UserData && Object.keys(UserData).length > 0) {
      setState({
        ...state,
        companyId: UserData?.companyId ?? "",
        typeId: UserData?.typeId ?? "",
        userdisplayname: UserData?.userDisplayName ?? "",
        userName: UserData?.userName ?? "",
        userEmailId: UserData?.userEmailId ?? "",
        userEmailPassword: UserData?.userEmailPassword ?? "",
        emailServerName: UserData?.emailServerName ?? "",
        emailServerPortNo: UserData?.emailServerPortNo ?? "",
        securitySSL: UserData?.securitySSL ?? "",
        securityTLS: UserData?.securityTLS ?? "",
        signatureImageUrl: UserData?.signatureImageUrl ?? "",
        emailBottomDescription: UserData?.emailBottomDescription ?? "",
        userMasterDivisionJson: UserData?.divisions.map((d) => ({
          EntryId: d?.entryId ?? "",
          FsNo: d?.fsNo ?? "",
          FinYearId: d?.finYearId ?? "",
          FinYearName: d?.finYearName ?? "",
          DivisionId: d?.divisionId ?? "",
          DivisionName: d?.divisionName ?? "",
        })),
      });
    }
  }, []);

  const handleInputChange = (key = "", e, type = "") => {
    let val = "";
    switch (type) {
      case "dropdown":
        val = e;
        break;
      case "date":
        val = formatDayjsDate(e);
        break;
      default:
        val = e.target.value;
        break;
    }
    console.log(key, val);
    setState({
      ...state,
      [key]: val,
    });
  };

  const handleAddDivision = async () => {
    const { divisionId, finYearId, userMasterDivisionJson } = state;
    if (!state.divisionId || !state.finYearId) {
      dispatch(
        showToast({
          message: "Please select both Division and Fin Year!",
          alert: { variant: "filled", color: "error" },
        })
      );

      return;
    }

    const exists = userMasterDivisionJson.some(
      (entry) =>
        entry.DivisionId === divisionId && entry.FinYearId === finYearId
    );

    if (exists) {
      dispatch(
        showToast({
          message: "This Division-FinYear combination already exists!",
          alert: { variant: "filled", color: "error" },
        })
      );
      return;
    }

    try {
      const res = await genrateEntId();
      console.log("Ent Id in user master", res.data);
      setState({
        ...state,
        userMasterDivisionJson: [
          ...userMasterDivisionJson,
          {
            EntryId: res?.data ?? "",
            FsNo: userMasterDivisionJson?.length + 1,
            DivisionId: divisionId,
            FinYearId: finYearId,
          },
        ],
        divisionId: null,
        finYearId: null,
      });
    } catch (error) {
      console.log("error genrating int id", error);
      dispatch(
        showToast({
          message: error?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    }
  };

  const handleRemoveDivisionYear = (index) => {
    setState({
      ...state,
      userMasterDivisionJson: state.userMasterDivisionJson.filter(
        (_, i) => i !== index
      ),
    });
  };

  const handleCreateUser = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      companyId,
      typeId,
      userdisplayname,
      userName,
      userPassword,
      userEmailId,
      userEmailPassword,
      emailServerName,
      emailServerPortNo,
      securitySSL,
      securityTLS,
      signatureImageUrl,
      emailBottomDescription,
      userMasterDivisionJson,
    } = state;

    try {
      let toast = "";
      const validationRes = await createUserValidationSchema.validate(
        {
          companyId,
          typeId,
          userdisplayname,
          userName,
          userPassword,
          userEmailId,
          securitySSL,
          securityTLS,
        },
        { abortEarly: false, context: { mode } }
      );
      if (validationRes) {
        if (userMasterDivisionJson?.length === 0) {
          throw new Error(
            "Please add at least one division and financial year to create user"
          );
        }
        if (mode === "create") {
          const res = await createUser({
            companyId,
            typeId,
            userdisplayname,
            userName,
            userPassword,
            userEmailId,
            userEmailPassword,
            emailServerName,
            emailServerPortNo,
            securitySSL,
            securityTLS,
            signatureImageUrl,
            emailBottomDescription,
            userMasterDivisionJson: JSON.stringify(userMasterDivisionJson),
            createBy: user_details?.userName ?? "",
          }).unwrap();
          toast = "User Created Successfully!";
          console.log(toast, res);
        } else {
          const res = await updateUser({
            userId: UserData?.userId ?? "",
            companyId,
            typeId,
            userdisplayname,
            userName,
            userPassword,
            userEmailId,
            userEmailPassword,
            emailServerName,
            emailServerPortNo,
            securitySSL,
            securityTLS,
            signatureImageUrl,
            emailBottomDescription,
            userMasterDivisionJson: JSON.stringify(userMasterDivisionJson),
            createBy: user_details?.userName ?? "",
          }).unwrap();
          toast = "User Updated Successfully!";
          console.log(toast, res);
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(-1);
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

  const handleOnBlur = async (key, value) => {
    console.log(`${key}: ${value}`);
    try {
      createUserValidationSchema.validateSyncAt(key, { [key]: value });
      setState({
        ...state,
        errors: {
          [key]: "",
        },
      });
    } catch (error) {
      const errObj = parseError(error);
      setState({
        ...state,
        errors: {
          ...state.errors,
          ...errObj,
        },
      });
    }
  };

  const handleEdit = (val, i) => {
    const { DivisionId, FinYearId } = val || {};
    console.log("d", DivisionId, FinYearId, val);
    setState({
      ...state,
      editDivisionId: DivisionId,
      editFinYearId: FinYearId,
      editIndex: i,
    });
  };

  const handleSave = (index) => {
    const { editDivisionId, editFinYearId, userMasterDivisionJson } = state;

    console.log("=== handleSave called ===");
    console.log("Editing row index:", index);
    console.log("Current editDivisionID:", editDivisionId);
    console.log("Current editFinYearId:", editFinYearId);
    console.log("Current row data:", userMasterDivisionJson[index]);
    console.log("All rows:", userMasterDivisionJson);

    // Both values must be selected
    if (!editDivisionId || !editFinYearId) {
      console.log("Warning: Both Division and Financial Year must be selected");
      dispatch(
        showToast({
          message: "Please select both Division and Financial Year.",
          alert: { variant: "filled", color: "warning" },
        })
      );
      return;
    }

    // Check for duplicates (excluding current row)
    const isDuplicate = userMasterDivisionJson.some((item, i) => {
      const duplicate =
        Number(item.DivisionId) === Number(editDivisionId) &&
        Number(item.FinYearId) === Number(editFinYearId) &&
        i !== index;

      console.log(`Checking row ${i}:`, item, "Duplicate?", duplicate);
      return duplicate;
    });

    if (isDuplicate) {
      console.log("Duplicate detected! Edit not saved.");
      dispatch(
        showToast({
          message: "This Division & Financial Year is already added!",
          alert: { variant: "filled", color: "error" },
        })
      );
      // Row stays in edit mode
      return;
    }

    console.log("No duplicates found. Saving changes...");

    // Save changes
    setState((prevState) => ({
      ...prevState,
      userMasterDivisionJson: prevState.userMasterDivisionJson.map((item, i) =>
        i === index
          ? {
              ...item,
              DivisionId: editDivisionId,
              FinYearId: editFinYearId,
            }
          : item
      ),
      editDivisionId: null,
      editFinYearId: null,
      editIndex: null,
    }));

    console.log("State updated successfully.");
  };

  return (
    <Grid
      size={{ xs: 12 }}
      container
      justifyContent="center"
      alignItems="center"
      height={{ xs: "100vh", sm: "80vh" }}
      // sx={GlobalStyles.grid}
    >
      <Grid size={{ xs: 11, sm: 10, md: 9, lg: 6 }}>
        <MainCard>
          <Grid size={{ xs: 12 }} container spacing={1}>
            <Grid container spacing={1}>
              <Grid size={{ xs: 12 }}>
                <Title
                  title={msg}
                  titleStyle={{
                    fontSize: "12px",
                    color: status === false ? "red" : "green",
                  }}
                  containerStyle={{ mb: 1 }}
                />
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  <Input
                    name="new-user"
                    required={true}
                    label="Username"
                    placeholder="Enter Username"
                    value={state.userName}
                    onChange={(e) => handleInputChange("userName", e)}
                    onBlur={(e) => handleOnBlur("userName", e.target.value)}
                    error={state.errors && state.errors["userName"]}
                  />
                  <Input
                    required={true}
                    label="Display Name"
                    placeholder="Enter Display Name"
                    value={state.userdisplayname}
                    onChange={(e) => handleInputChange("userdisplayname", e)}
                    onBlur={(e) =>
                      handleOnBlur("userdisplayname", e.target.value)
                    }
                    error={state.errors && state.errors["userdisplayname"]}
                  />
                </Stack>
              </Grid>
              <Grid
                size={{ xs: 12, sm: 6 }}
                display={mode === "create" ? "block" : "none"}
              >
                <Input
                  name="new-password"
                  required={true}
                  label="Password"
                  placeholder="Enter Password"
                  type="password"
                  value={state.userPassword}
                  onChange={(e) => handleInputChange("userPassword", e)}
                  onBlur={(e) => handleOnBlur("userPassword", e.target.value)}
                  error={state.errors && state.errors["userPassword"]}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  required={true}
                  label="Company"
                  placeholder="Select Company"
                  data={compData}
                  value={state.companyId}
                  idKey="id"
                  onChange={(e) =>
                    handleInputChange("companyId", e, "dropdown")
                  }
                  onBlur={() => handleOnBlur("companyId", state.companyId)}
                  error={state.errors && state.errors["companyId"]}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  required={true}
                  label="User Type"
                  placeholder="Select User Type"
                  data={UserTypeData}
                  value={state.typeId}
                  onChange={(e) => handleInputChange("typeId", e, "dropdown")}
                  onBlur={() => handleOnBlur("typeId", state.typeId)}
                  error={state.errors && state.errors["typeId"]}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Email"
                  placeholder="Enter Email"
                  type="email"
                  value={state.userEmailId}
                  onChange={(e) => handleInputChange("userEmailId", e)}
                  onBlur={(e) => handleOnBlur("userEmailId", e.target.value)}
                  error={state.errors && state.errors["userEmailId"]}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Email Password"
                  placeholder="Enter Email Password"
                  type="password"
                  value={state.userEmailPassword}
                  onChange={(e) => handleInputChange("userEmailPassword", e)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Email Server"
                  placeholder="Enter Email Server"
                  value={state.emailServerName}
                  onChange={(e) => handleInputChange("emailServerName", e)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Email Port"
                  placeholder="Enter Email Port"
                  value={state.emailServerPortNo}
                  onChange={(e) => handleInputChange("emailServerPortNo", e)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  required={true}
                  label="SSL"
                  placeholder="Select SSL"
                  data={[
                    { id: "N", name: "No" },
                    { id: "Y", name: "Yes" },
                  ]}
                  value={state.securitySSL}
                  onChange={(e) =>
                    handleInputChange("securitySSL", e, "dropdown")
                  }
                  onBlur={() => handleOnBlur("securitySSL", state.securitySSL)}
                  error={state.errors && state.errors["securitySSL"]}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AutoComplete
                  required={true}
                  label="TLS"
                  placeholder="Select TLS"
                  data={[
                    { id: "N", name: "No" },
                    { id: "Y", name: "Yes" },
                  ]}
                  value={state.securityTLS}
                  onChange={(e) =>
                    handleInputChange("securityTLS", e, "dropdown")
                  }
                  onBlur={() => handleOnBlur("securityTLS", state.securityTLS)}
                  error={state.errors && state.errors["securityTLS"]}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Signature Url"
                  placeholder="Enter Signature Url"
                  value={state.signatureImageUrl}
                  onChange={(e) => handleInputChange("signatureImageUrl", e)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Input
                  label="Email Bootom Description"
                  placeholder="Enter Email Bootom Description"
                  value={state.emailBottomDescription}
                  onChange={(e) =>
                    handleInputChange("emailBottomDescription", e)
                  }
                />
              </Grid>

              <MainCard sx={{ width: "100%" }}>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={styles?.tCell}>Division</TableCell>
                        <TableCell sx={styles?.tCell}>Fin Year</TableCell>
                        <TableCell align="center" sx={styles?.tCell} width={5}>
                          Action
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {state.userMasterDivisionJson.map((umd, index) => (
                        <TableRow key={index}>
                          <TableCell sx={styles?.tCell}>
                            {state.editIndex === index ? (
                              <AutoComplete
                                label="Division"
                                placeholder="Select Division"
                                value={state.editDivisionId || umd.DivisionId}
                                data={divData}
                                onChange={(e) =>
                                  handleInputChange(
                                    "editDivisionId",
                                    e,
                                    "dropdown"
                                  )
                                }
                              />
                            ) : (
                              divData &&
                              divData.find((d) => d.id === umd.DivisionId).name
                            )}
                          </TableCell>
                          <TableCell sx={styles?.tCell}>
                            {state.editIndex === index ? (
                              <AutoComplete
                                label="Fin Year"
                                placeholder="Select Fin Year"
                                type="finYear"
                                value={state.editFinYearId || umd.FinYearId}
                                data={finYearData}
                                onChange={(e) =>
                                  handleInputChange(
                                    "editFinYearId",
                                    e,
                                    "dropdown"
                                  )
                                }
                              />
                            ) : (
                              formatFinancialYear(
                                finYearData &&
                                  finYearData.find(
                                    (f) => f.id === umd.FinYearId
                                  ).name
                              )
                            )}
                          </TableCell>
                          <TableCell
                            width={5}
                            sx={styles?.tCell}
                            align="center"
                          >
                            {state.editIndex !== index ? (
                              <Stack
                                direction="row"
                                spacing={1}
                                justifyContent="center"
                              >
                                <IconButton
                                  area-label="edit"
                                  onClick={() => handleEdit(umd, index)}
                                >
                                  <EditOutlined style={styles?.icon()} />
                                </IconButton>
                                <IconButton
                                  area-label="delete"
                                  onClick={() =>
                                    handleRemoveDivisionYear(index)
                                  }
                                >
                                  <DeleteOutlined style={styles?.icon("red")} />
                                </IconButton>
                              </Stack>
                            ) : (
                              <Btn
                                aria-label="save"
                                variant="text"
                                title="Save"
                                onClick={() => handleSave(index)}
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell sx={styles?.tCell}>
                          <AutoComplete
                            label="Division"
                            placeholder="Select Division"
                            value={state.divisionId}
                            data={divData}
                            onChange={(e) =>
                              handleInputChange("divisionId", e, "dropdown")
                            }
                          />
                        </TableCell>
                        <TableCell sx={styles?.tCell}>
                          <AutoComplete
                            label="Fin Year"
                            placeholder="Select Fin Year"
                            type="finYear"
                            value={state.finYearId}
                            data={finYearData}
                            onChange={(e) =>
                              handleInputChange("finYearId", e, "dropdown")
                            }
                          />
                        </TableCell>
                        <TableCell width={5} sx={styles?.tCell} align="center">
                          <Btn
                            title="Add"
                            variant="outlined"
                            startIcon={
                              <PlusOutlined style={{ fontSize: "16px" }} />
                            }
                            onClick={handleAddDivision}
                            btnStyle={{ py: 0.8 }}
                          />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </MainCard>
            </Grid>
          </Grid>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              // marginTop: 4,
              gap: 2,
            }}
          >
            <Btn
              title="cancel"
              onClick={() => navigate(-1)}
              variant="outlined"
              btnStyle={styles.btn}
            />
            <Btn
              title={mode === "create" ? "Create" : "Update"}
              onClick={handleCreateUser}
              btnStyle={styles.btn}
            />
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditUsers;

const styles = {
  icon: (color) => ({
    color: color || "rgb(101 118 255 / 60%)",
    fontSize: "16px",
  }),
  tCell: {
    "&.MuiTableCell-root": {
      padding: "10px",
    },
  },
  btn: {
    width: "fit-content",
  },
};
