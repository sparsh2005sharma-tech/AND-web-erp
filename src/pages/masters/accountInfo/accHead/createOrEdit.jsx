import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { ulid } from 'ulid';
import { MainCard, Input, DateInput, Btn, AutoComplete, Title } from "@/common";
import { formatDayjsDate, getObj, parseError } from "@/utilities/utils";
import {
  accNature,
  accType,
  gstrUploadType,
  localStorageKeys,
  reconcileType,
} from "@/utilities/constant";
import {
  useCreateAccHeadMutation,
  useGetAccGrpCboQuery,
  useGetAccHeadBalByIdQuery,
  useGetAccHeadMasterDivByIdQuery,
  useUpdateAccHeadMutation,
  useGetAccHeadMsmeCboQuery,
} from "@/services/masterServices/accInfoServices";
import { useGetAreaCboQuery } from "@/services/masterServices/areaServices";
import { useGetGstCmdtCboQuery } from "@/services/masterServices/productInfo";
import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";
import { useDispatch, useSelector } from "react-redux";
import pathNames from "@/utilities/pathNames";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { accHeadValidationSchema } from "@/utilities/validation";

const panelInputMap = {
  panel1: [
    "accountName",
    "accountPrintName",
    "accountGroup",
    "accountNature",
    "accountType",
  ],
  panel2: ["areaId", "pinCode", "phoneNo", "emailId"],
  panel3: ["panNo", "gstin", "gstrUploadType", "accountReconcileType"],
};

export const createDivisionArray = (divisions = [], arr = []) => {
  let rar = [];
  console.log("arr:", arr);
  let filteredOld = arr.filter((item) => divisions.includes(item.divisionId));
  const existingKeys = new Set(filteredOld.map((fo) => fo.divisionId));

  let fsNo = filteredOld.length + 1;

  for (const d of divisions) {
    if (!existingKeys.has(d)) {
      rar.push({
        tempId: ulid(),
        fsNo: fsNo++,
        divisionId: d,
      });
    }
  }

  return [...filteredOld, ...rar];
};

const isFetchBal = (acc, isEdit) => {
  return !isEdit || getObj(acc).count === 0 || !acc?.accountId;
};

const initialState = {
  accountName: "",
  accountPrintName: "",
  accountAlias: "",
  accountAddress: "",
  accountType: "",
  accountNature: "",
  accountGroup: {},
  billWiseOutstanding: "N",
  subNarration: "N",
  area: {},
  phoneNo: "",
  emailId: "",
  gstin: "",
  panNo: "",
  pinCode: "",
  smsMobileNo: "",
  creditDays: 0,
  creditLimit: 0,
  msmeType: "",
  msmeRegistrationNo: "",
  partyBankAcNo: "",
  partyBankIfscCode: "",
  partyBankAcType: "",
  partyBankName: "",
  partyBankBranch: "",
  partyBankSwiftCode: "",
  contactPerson: "",
  accountRemark: "",
  isPrimaryAccount: true,
  dactiveDate: null,
  acheadBalanceJson: [],
  masterDivisionJson: [],
  finYearId: null,
  ourBankAccountNo: "",
  ourBankAccountType: "",
  ourBankAccountAdCode: "",
  ourBankAccountSwiftCode: "",
  ourBankAccountLimit: 0,
  correspondingBankName: "",
  correspondingBankBranch: "",
  correspondingBankSwiftCode: "",
  commodityId: null,
  gstrUploadType: "",
  accountReconcileType: "",
  lastAccountReconcileDate: null,
  divisions: [],
  fetchArea: false,
  fetchGrp: false,
  fetchCmdt: false,
  fetchDiv: false,
  fetchMsme: false,
  errors: {},
};

const CreateOrEditAccountHead = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [createAccHead] = useCreateAccHeadMutation();
  const [updateAccHead] = useUpdateAccHeadMutation();
  const { fin_year } = useSelector((state) => state.auth);
  const { mode = "create", data: acc = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";
  const [state, setState] = useState(initialState);
  const [expanded, setExpanded] = useState({
    panel1: true,
    panel2: false,
    panel3: false,
    panel4: false,
    panel5: false,
    panel6: false,
    panel7: false,
  });
  const { data: grp = [], isFetching: grpFetching } = useGetAccGrpCboQuery(
    undefined,
    { skip: !isEdit && !state.fetchGrp }
  );
  const { data: area = [], isFetching: areaFetching } = useGetAreaCboQuery(
    {DeactiveType:"NO"},
    { skip: !isEdit && !state.fetchArea }
  );
  const { data: cmdt = [], isFetching: cmdtFetching } = useGetGstCmdtCboQuery(
    undefined,
    { skip: !isEdit && !state.fetchCmdt }
  );
  const { data: div = [], isFetching: divFetching } = useGetDivisionCboQuery(
    undefined,
    { skip: !isEdit && !state.fetchDiv }
  );
  const { data: msme = [], isFetching: msmeFetching } =
    useGetAccHeadMsmeCboQuery(undefined, { skip: !isEdit && !state.fetchMsme });

  const {
    data: balData,
    isFetching: balFetch,
    isError: balIsErr,
    error: balErr,
  } = useGetAccHeadBalByIdQuery(
    { id: acc?.accountId, finYear: fin_year },
    {
      skip: isFetchBal(acc, isEdit),
      refetchOnMountOrArgChange: true,
    }
  );

  const {
    data: mdData,
    isFetching: mdFetch,
    isError: mdIsErr,
    error: mdErr,
  } = useGetAccHeadMasterDivByIdQuery(acc?.accountId, {
    skip: isFetchBal(acc, isEdit),
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (mode === "edit" && acc && Object.keys(acc).length > 0) {
      const normalizeData = (data) =>
        Array.isArray(data)
          ? [...data]
              .sort((a, b) => (a.fsNo || 0) - (b.fsNo || 0))
              .map((item, idx) => ({
                ...item,
                fsNo: idx + 1,
              }))
          : [];
      const bal = normalizeData(balData);
      const md = normalizeData(mdData);
      setState({
        ...state,
        accountName: acc?.accountName ?? "",
        accountPrintName: acc?.accountPrintName ?? "",
        accountAlias: acc?.accountAlias ?? "",
        accountAddress: acc?.accountAddress ?? "",
        accountType: acc?.accountType ?? "",
        accountNature: acc?.accountNature ?? "",
        accountGroup: {
          groupId: acc?.accountGroupId,
          groupNature: acc?.accountClass,
        },
        billWiseOutstanding: acc?.billWiseOutstanding ?? "",
        subNarration: acc?.subNarration ?? "",
        area: area?.find((a) => a.areaId === acc?.areaId) ?? {},
        phoneNo: acc?.phoneNo ?? "",
        emailId: acc?.emailId ?? "",
        gstin: acc?.gstin ?? "",
        panNo: acc?.panNo ?? "",
        pinCode: acc?.pinCode ?? "",
        smsMobileNo: acc?.smsMobileNo ?? "",
        creditDays: acc?.creditDays ?? "",
        creditLimit: acc?.creditLimit ?? "",
        msmeType: acc?.msmeType ?? "",
        msmeRegistrationNo: acc?.msmeRegistrationNo ?? "",
        partyBankAcNo: acc?.partyBankAcNo ?? "",
        partyBankIfscCode: acc?.partyBankIfscCode ?? "",
        partyBankAcType: acc?.partyBankAcType ?? "",
        partyBankName: acc?.partyBankName ?? "",
        partyBankBranch: acc?.partyBankBranch ?? "",
        partyBankSwiftCode: acc?.partyBankSwiftCode ?? "",
        contactPerson: acc?.contactPerson ?? "",
        accountRemark: acc?.accountRemark ?? "",
        dactiveDate: acc?.dactiveDate ?? null,
        ourBankAccountNo: acc?.ourBankAccountNo ?? "",
        ourBankAccountType: acc?.ourBankAccountType ?? "",
        ourBankAccountAdCode: acc?.ourBankAccountAdCode ?? "",
        ourBankAccountSwiftCode: acc?.ourBankAccountSwiftCode ?? "",
        ourBankAccountLimit: acc?.ourBankAccountLimit ?? "",
        correspondingBankName: acc?.correspondingBankName ?? "",
        correspondingBankBranch: acc?.correspondingBankBranch ?? "",
        correspondingBankSwiftCode: acc?.correspondingBankSwiftCode ?? "",
        commodityId: acc?.commodityId || null,
        gstrUploadType: acc?.gstrUploadType ?? "",
        accountReconcileType: acc?.accountReconcileType ?? "",
        lastAccountReconcileDate: acc?.lastAccountReconcileDate ?? null,
        acheadBalanceJson: bal,
        masterDivisionJson: md,
        divisions: md?.map((item) => item.divisionId) ?? [],
      });
    }
  }, [balData, mdData]);

  const handlePanels = (panel) => (event, isExpanded) => {
    setExpanded((prev) => ({
      ...prev,
      [panel]: isExpanded,
    }));
  };

  const handleInputChange = (key, value) => {
    let val = value;
    if (key && key.toUpperCase().includes("DATE")) {
      val = formatDayjsDate(value);
    }

    setState((prevState) => ({
      ...prevState,
      [key]: val,
      errors: {
        ...prevState.errors,
        [key]: "",
      },
    }));
  };

  const handleOnBlur = (key, value) => {
    console.log("key", key, ":", value);
    try {
      accHeadValidationSchema.validateSyncAt(key, { [key]: value });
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

  const handleSubmit = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      accountName,
      accountPrintName,
      accountAlias,
      accountAddress,
      accountType,
      accountNature,
      accountGroup: { groupId = null, groupNature = "" },
      billWiseOutstanding,
      subNarration,
      area: { areaId },
      phoneNo,
      emailId,
      gstin,
      panNo,
      pinCode,
      smsMobileNo,
      creditDays,
      creditLimit,
      msmeType,
      msmeRegistrationNo,
      partyBankAcNo,
      partyBankIfscCode,
      partyBankAcType,
      partyBankName,
      partyBankBranch,
      partyBankSwiftCode,
      contactPerson,
      accountRemark,
      isPrimaryAccount,
      dactiveDate,
      acheadBalanceJson,
      masterDivisionJson,
      ourBankAccountNo,
      ourBankAccountType,
      ourBankAccountAdCode,
      ourBankAccountSwiftCode,
      ourBankAccountLimit,
      correspondingBankName,
      correspondingBankBranch,
      correspondingBankSwiftCode,
      commodityId,
      gstrUploadType,
      accountReconcileType,
      lastAccountReconcileDate,
      divisions,
    } = state;

    try {
      const validationRes = await accHeadValidationSchema.validate(
        {
          accountName,
          accountPrintName,
          accountType,
          accountNature,
          accountGroupId: groupId,
          areaId,
          phoneNo,
          emailId,
          gstin,
          panNo,
          pinCode,
          accountReconcileType,
          gstrUploadType,
        },
        { abortEarly: false }
      );
      if (validationRes) {
        let bal = createDivisionArray(
            divisions,
            isEdit ? acheadBalanceJson : []
          ),
          md = createDivisionArray(divisions, isEdit ? masterDivisionJson : []);
        let payload = {
          accountName,
          accountPrintName,
          accountAlias,
          accountAddress,
          accountType,
          accountNature,
          accountGroupId: groupId,
          accountClass: groupNature,
          billWiseOutstanding,
          subNarration,
          areaId,
          phoneNo,
          emailId,
          gstin,
          panNo,
          pinCode,
          smsMobileNo,
          creditDays,
          creditLimit,
          msmeType,
          updateId: 1,
          msmeRegistrationNo,
          partyBankAcNo,
          partyBankIfscCode,
          partyBankAcType,
          partyBankName,
          partyBankBranch,
          partyBankSwiftCode,
          contactPerson,
          accountRemark,
          isPrimaryAccount,
          finYearId: fin_year,
          ourBankAccountNo,
          ourBankAccountType,
          ourBankAccountAdCode,
          ourBankAccountSwiftCode,
          ourBankAccountLimit,
          correspondingBankName,
          correspondingBankBranch,
          correspondingBankSwiftCode,
          commodityId:commodityId || null,
          gstrUploadType,
          accountReconcileType,
          lastAccountReconcileDate,
          acheadBalanceJson: bal,
          masterDivisionJson: md,
        };
        if (!isEdit) {
          await createAccHead(payload).unwrap();
        } else {
          payload.accountId = acc?.accountId;
          payload.updateId = acc?.updateId + 1;
          payload.dactiveDate = dactiveDate;
          await updateAccHead(payload).unwrap();
        }
      }
      navigate(pathNames.AccHeadMaster);
    } catch (error) {
      const errObj = parseError(error);
      setState({
        ...state,
        errors: errObj,
      });
      // for (const panelKey of Object.keys(panelInputMap)) {
      //   const fields = panelInputMap[panelKey];
      //   const invalidField = fields.find((key) => errObj[key]);

      //   if (invalidField) {
      //     setExpanded((prev) => ({ ...prev, [panelKey]: true }));

      //     // Delay to allow DOM update before focusing
      //     setTimeout(() => {
      //       const el = document.querySelector(`[name="${invalidField}"]`);
      //       if (el) {
      //         el.scrollIntoView({ behavior: "smooth", block: "center" });
      //         el.focus();
      //       }
      //     }, 100);
      //     break;
      //   }
      // }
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
    <Grid container justifyContent="center" alignItems="center">
      <Grid size={{ xs: 12, sm: 12, md: 10, lg: 8 }}>
        <MainCard boxShadow shadow={20}>
          <Accordion
            expanded={expanded.panel1}
            onChange={handlePanels("panel1")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel1-content"
              id="panel1-header"
            >
              <Title title="Account Details" titleStyle={{ color: "black" }} />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Input
                    required
                    label="Name"
                    value={state.accountName}
                    onChange={(e) =>
                      handleInputChange("accountName", e.target.value)
                    }
                    onBlur={(e) => handleOnBlur("accountName", e.target.value)}
                    error={state?.errors?.accountName ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Input
                    required
                    label="Print Name"
                    value={state.accountPrintName}
                    onChange={(e) =>
                      handleInputChange("accountPrintName", e.target.value)
                    }
                    onBlur={(e) =>
                      handleOnBlur("accountPrintName", e.target.value)
                    }
                    error={state?.errors?.accountPrintName ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Alias"
                    value={state.accountAlias}
                    maxLength={10}
                    onChange={(e) =>
                      handleInputChange(
                        "accountAlias",
                        e.target.value.toUpperCase()
                      )
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    required
                    label="Group"
                    placeholder="Select Group"
                    isLoading={grpFetching}
                    data={grp}
                    idKey="groupId"
                    labelKey="groupName"
                    returnObj
                    value={state.accountGroup?.groupId}
                    onChange={(e) => handleInputChange("accountGroup", e)}
                    onFocus={() => handleInputChange("fetchGrp", true)}
                    onBlur={(e) =>
                      handleOnBlur("accountGroupId", e.target.value)
                    }
                    error={state?.errors?.accountGroupId ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    required
                    label="Account Nature"
                    placeholder="Select Account Nature"
                    data={accNature}
                    value={state.accountNature}
                    onChange={(e) => handleInputChange("accountNature", e)}
                    onBlur={(e) =>
                      handleOnBlur("accountNature", e.target.value)
                    }
                    error={state?.errors?.accountNature ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    required
                    label="Account Type"
                    placeholder="Select Account Type"
                    data={accType}
                    value={state.accountType}
                    onChange={(e) => handleInputChange("accountType", e)}
                    onBlur={(e) => handleOnBlur("accountType", e.target.value)}
                    error={state?.errors?.accountType ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    label="Commodity"
                    placeholder="Select Commodity"
                    isLoading={cmdtFetching}
                    value={state?.commodityId}
                    data={cmdt}
                    onChange={(e) => handleInputChange("commodityId", e)}
                    onFocus={() => handleInputChange("fetchCmdt", true)}
                  />
                </Grid>
                {isEdit && (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <DateInput
                      label="Dactivate Date"
                      value={state.dactiveDate}
                      onChange={(e) => handleInputChange("dactiveDate", e)}
                    />
                  </Grid>
                )}
                <FormControlLabel
                  label="Billwise Outstanding"
                  control={
                    <Checkbox
                      checked={state.billWiseOutstanding === "Y"}
                      onChange={({ target: { checked } }) =>
                        handleInputChange(
                          "billWiseOutstanding",
                          checked ? "Y" : "N"
                        )
                      }
                    />
                  }
                />
                <FormControlLabel
                  label="Sub Narration"
                  control={
                    <Checkbox
                      checked={state.subNarration === "Y"}
                      onChange={({ target: { checked } }) =>
                        handleInputChange("subNarration", checked ? "Y" : "N")
                      }
                    />
                  }
                />
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded.panel2}
            onChange={handlePanels("panel2")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel2-content"
              id="panel2-header"
            >
              <Title
                title="Communication Details"
                titleStyle={{ color: "black" }}
              />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <Input
                    label="Account Address"
                    value={state.accountAddress}
                    multiline
                    maxLength={500}
                    rows={4}
                    onChange={(e) =>
                      handleInputChange("accountAddress", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    label="Area"
                    placeholder="Select Area"
                    value={state.area?.areaId}
                    isLoading={areaFetching}
                    idKey="areaId"
                    labelKey="areaName"
                    returnObj
                    data={area ?? []}
                    onChange={(e) => handleInputChange("area", e)}
                    onFocus={() => handleInputChange("fetchArea", true)}
                    onBlur={(e) => handleOnBlur("areaId", e.target.value)}
                    error={state?.errors?.areaId ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="State"
                    value={state?.area?.stateName ?? ""}
                    readOnly
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Pin Code"
                    value={state?.pinCode}
                    onChange={(e) =>
                      handleInputChange("pinCode", e.target.value)
                    }
                    onBlur={(e) => handleOnBlur("pinCode", e.target.value)}
                    error={state?.errors?.pinCode ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Phone Number"
                    value={state.phoneNo}
                    type="number"
                    onChange={(e) =>
                      handleInputChange("phoneNo", e.target.value)
                    }
                    onBlur={(e) => handleOnBlur("phoneNo", e.target.value)}
                    error={state?.errors?.phoneNo ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Sms Mobile Number"
                    value={state.smsMobileNo}
                    type="number"
                    onChange={(e) =>
                      handleInputChange("smsMobileNo", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Email"
                    value={state.emailId}
                    onChange={(e) =>
                      handleInputChange("emailId", e.target.value)
                    }
                    onBlur={(e) => handleOnBlur("emailId", e.target.value)}
                    error={state?.errors?.emailId ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Input
                    label="Remark"
                    value={state.accountRemark}
                    multiline
                    maxLength={500}
                    rows={4}
                    onChange={(e) =>
                      handleInputChange("accountRemark", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Input
                    label="Contact Person"
                    value={state.contactPerson}
                    multiline
                    maxLength={500}
                    rows={4}
                    onChange={(e) =>
                      handleInputChange("contactPerson", e.target.value)
                    }
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded.panel3}
            onChange={handlePanels("panel3")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel3-content"
              id="panel3-header"
            >
              <Title
                title="Tax & Credit Details"
                titleStyle={{ color: "black" }}
              />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Pan No"
                    value={state.panNo}
                    maxLength={10}
                    onChange={(e) =>
                      handleInputChange("panNo", e.target.value.toUpperCase())
                    }
                    onBlur={(e) => handleOnBlur("panNo", e.target.value)}
                    error={state?.errors?.panNo ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 8, sm: 4, md: 6 }}>
                  <Input
                    label="Gstin No"
                    value={state.gstin}
                    maxLength={15}
                    onChange={(e) =>
                      handleInputChange("gstin", e.target.value.toUpperCase())
                    }
                    onBlur={(e) => handleOnBlur("gstin", e.target.value)}
                    error={state?.errors?.gstin ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 4, sm: 2, md: 2 }}>
                  <Btn
                    title="Get Details"
                    btnStyle={{ whiteSpace: "nowrap" }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    solo
                    label="Msme Type"
                    placeholder="Select Msme Type"
                    value={state.msmeType}
                    isLoading={msmeFetching}
                    data={msme ?? []}
                    idKey="name"
                    onChange={(e) => handleInputChange("msmeType", e)}
                    onFocus={(e) => handleInputChange("fetchMsme", true)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Msme Registration No"
                    value={state.msmeRegistrationNo}
                    onChange={(e) =>
                      handleInputChange("msmeRegistrationNo", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    required
                    label="Gstr Upload Type"
                    placeholder="Select Upload Type"
                    value={state?.gstrUploadType}
                    data={gstrUploadType}
                    onChange={(e) => handleInputChange("gstrUploadType", e)}
                    onBlur={(e) =>
                      handleOnBlur("gstrUploadType", e.target.value)
                    }
                    error={state?.errors?.gstrUploadType ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Credit Days"
                    value={state?.creditDays}
                    type="number"
                    onChange={(e) =>
                      handleInputChange("creditDays", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Credit Limit"
                    value={state?.creditLimit}
                    type="number"
                    onChange={(e) =>
                      handleInputChange("creditLimit", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <AutoComplete
                    label="Reconcile Type"
                    placeholder="Select Reconcile Type"
                    value={state?.accountReconcileType}
                    data={reconcileType}
                    onChange={(e) =>
                      handleInputChange("accountReconcileType", e)
                    }
                    onBlur={(e) => handleOnBlur("accountReconcileType", e)}
                    error={state?.errors?.accountReconcileType ?? ""}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <DateInput
                    label="Reconcile Date"
                    value={state?.lastAccountReconcileDate}
                    onChange={(e) =>
                      handleInputChange("lastAccountReconcileDate", e)
                    }
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded.panel4}
            onChange={handlePanels("panel4")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel4-content"
              id="panel4-header"
            >
              <Title
                title="Party Bank Details"
                titleStyle={{ color: "black" }}
              />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Bank Name"
                    value={state.partyBankName}
                    onChange={(e) =>
                      handleInputChange("partyBankName", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Account No"
                    value={state.partyBankAcNo}
                    onChange={(e) =>
                      handleInputChange("partyBankAcNo", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Account Type"
                    value={state.partyBankAcType}
                    onChange={(e) =>
                      handleInputChange("partyBankAcType", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Bank Branch"
                    value={state.partyBankBranch}
                    onChange={(e) =>
                      handleInputChange("partyBankBranch", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Ifsc Code"
                    value={state.partyBankIfscCode}
                    onChange={(e) =>
                      handleInputChange("partyBankIfscCode", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Swift Code"
                    value={state.partyBankSwiftCode}
                    onChange={(e) =>
                      handleInputChange("partyBankSwiftCode", e.target.value)
                    }
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded.panel5}
            onChange={handlePanels("panel5")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel5-content"
              id="panel5-header"
            >
              <Title
                title="Corresponding Bank Details"
                titleStyle={{ color: "black" }}
              />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Bank Name"
                    value={state.correspondingBankName}
                    onChange={(e) =>
                      handleInputChange("correspondingBankName", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Bank Branch"
                    value={state.correspondingBankBranch}
                    onChange={(e) =>
                      handleInputChange(
                        "correspondingBankBranch",
                        e.target.value
                      )
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Swift Code"
                    value={state.correspondingBankSwiftCode}
                    onChange={(e) =>
                      handleInputChange(
                        "correspondingBankSwiftCode",
                        e.target.value
                      )
                    }
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded.panel6}
            onChange={handlePanels("panel6")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel6-content"
              id="panel6-header"
            >
              <Title title="Our Bank Details" titleStyle={{ color: "black" }} />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Account No"
                    value={state.ourBankAccountNo}
                    onChange={(e) =>
                      handleInputChange("ourBankAccountNo", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Account Type"
                    value={state.ourBankAccountType}
                    onChange={(e) =>
                      handleInputChange("ourBankAccountType", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Bank Ad Code"
                    value={state.ourBankAccountAdCode}
                    onChange={(e) =>
                      handleInputChange("ourBankAccountAdCode", e.target.value)
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Swift Code"
                    value={state.ourBankAccountSwiftCode}
                    onChange={(e) =>
                      handleInputChange(
                        "ourBankAccountSwiftCode",
                        e.target.value
                      )
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Input
                    label="Account Limit"
                    value={state.ourBankAccountLimit}
                    type="number"
                    onChange={(e) =>
                      handleInputChange("ourBankAccountLimit", e.target.value)
                    }
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded.panel7}
            onChange={handlePanels("panel7")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel7-content"
              id="panel7-header"
            >
              <Title title="Division Mapping" titleStyle={{ color: "black" }} />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <AutoComplete
                label="Divisions"
                placeholder="Select Divisions"
                multiple
                isLoading={divFetching}
                data={div ?? []}
                closeOnSelect
                tagLimit={50}
                value={state.divisions}
                onChange={(e) => handleInputChange("divisions", e)}
                onFocus={() => handleInputChange("fetchDiv", true)}
              />
            </AccordionDetails>
          </Accordion>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 4,
              gap: 2,
            }}
          >
            <Btn
              title="Cancel"
              variant="outlined"
              onClick={() => navigate(pathNames.AccHeadMaster)}
              btnStyle={styles.btn}
            />
            <Tooltip
              arrow
              placement="top"
              title={
                state.divisions.length === 0
                  ? "Please select at least one division to proceed"
                  : ""
              }
            >
              <span>
                <Btn
                  title={`${
                    mode === "create" ? "Create" : "Update"
                  } Account Head`}
                  onClick={handleSubmit}
                  disabled={state.divisions.length === 0}
                  btnStyle={styles.btn}
                />
              </span>
            </Tooltip>
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditAccountHead;

const styles = {
  icon: {
    fontSize: "16px",
  },
  tCell: {
    "&.MuiTableCell-root": {
      padding: "10px",
    },
  },
  card: {
    className: "shadow-inner",
    headerSX: { py: 1 },
    contentSX: {
      pt: 1,
      gap: 1,
      display: "flex",
      flexDirection: "column",
    },
    border: true,
    sx: {
      bgcolor: "rgb(249 250 251 / var(--tw-bg-opacity, 1))",
      borderColor: "rgb(229 231 235 / var(--tw-border-opacity, 1))",
    },
  },
  input: {
    bgcolor: "white",
  },
  acd: {
    marginBottom: 3,
    borderRadius: "8px",
    boxShadow: 3,
    transition: "all 300ms ease-in-out",
    "& button:focus, & button:focus-visible": {
      outline: "none",
    },
  },
  acdSmry: {
    expandIcon: <ExpandMoreIcon sx={{ color: "#5c5cf0" }} />,
    sx: {
      backgroundColor: "#EEEDFC",
      borderBottom: "1px solid",
      borderColor: "#D5D1F8",
      borderTopLeftRadius: "8px",
      borderTopRightRadius: "8px",
      "&:hover": {
        backgroundColor: "#B9B2F3",
      },
      "&.Mui-expanded": {
        backgroundColor: "#9C93EE",
      },
      transition: "background-color 200ms ease-in-out",
    },
  },
  btn: {
    width: "fit-content",
  },
};
