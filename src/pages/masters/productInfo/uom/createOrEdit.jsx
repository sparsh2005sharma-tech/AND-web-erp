import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { formatDayjsDate, parseError } from "@/utilities/utils";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import {
  MainCard,
  Input,
  DateInput,
  Btn,
  Title,
} from "@/common";
import {
  GlobalStyles,
  localStorageKeys,
  masterKeys,
} from "@/utilities/constant";
import {
  useCreateUOMMutation,
  useUpdateUOMMutation,
} from "@/services/masterServices/productInfo";
import useAvailabilityChecker from "@/utilities/avalabilityChecker";
import { createUOMValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";

const initialState = {
  uomName: "",
  uomSymbol: "",
  gstUomSymbol: "",
  noOfDecimal: "",
  deactivateDate: null,
  errors: {},
};

const CreateOrEditUOM = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode = "create", data: uomData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const [state, setState] = useState(initialState);
  const [createUOM] = useCreateUOMMutation();
  const [updateUOM] = useUpdateUOMMutation();
  const { msg, status } = useAvailabilityChecker({
    master: masterKeys.UOM,
    mode,
    name: state?.uomName,
    editModeName: uomData?.uomName ?? "",
  });

  useEffect(() => {
    if (mode === "edit" && uomData && Object.keys(uomData).length > 0) {
      setState({
        ...state,
        uomName: uomData?.uomName ?? "",
        uomSymbol: uomData?.uomSymbol ?? "",
        gstUomSymbol: uomData?.gstUomSymbol ?? "",
        noOfDecimal: uomData?.noOfDecimal ?? "",
        deactivateDate: uomData?.dactiveDate ?? null,
      });
    }
  }, []);

  const handleInputChange = (key, e) => {
    let val = "";
    switch (key) {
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

  const handleCreateUOM = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const { uomName, uomSymbol, gstUomSymbol, noOfDecimal, deactivateDate } =
      state;

    try {
      let toast = "";
      const validationRes = await createUOMValidationSchema.validate(
        { uomName, uomSymbol, gstUomSymbol },
        { abortEarly: false }
      );

      if (validationRes) {
        let payload = {
          uomName,
          uomSymbol,
          gstUomSymbol,
          noOfDecimal,
        };
        if (mode === "create") {
          await createUOM(payload).unwrap();
          toast = "UOM Created Successfully!";
        } else {
          payload = {
            uomId: uomData?.uomId,
            dactiveDate: deactivateDate,
            ...payload,
          };
          await updateUOM(payload).unwrap();
          toast = "UOM Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.UOMMaster);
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
      console.log("error in handle create uom", error);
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
      <MainCard
        sx={GlobalStyles.card}
        border={false}
        boxShadow
        shadow={(theme) => theme.customShadows.z1}
      >
        {msg && (
          <Title
            title={msg}
            titleStyle={{
              fontSize: "12px",
              color: status === false ? "red" : "green",
              py: 1.2,
            }}
          />
        )}
        <Grid container spacing={2}>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label="UOM Name"
              placeholder="Enter UOM Name"
              required={true}
              value={state?.uomName}
              onChange={(e) => handleInputChange("uomName", e)}
              error={state.errors["uomName"]}
            />
          </Grid>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label="UOM Symbol"
              placeholder="Enter UOM Symbol"
              required={true}
              value={state?.uomSymbol}
              onChange={(e) => handleInputChange("uomSymbol", e)}
              error={state.errors["uomSymbol"]}
            />
          </Grid>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label=" Gst UOM Symbol"
              placeholder="Enter Gst UOM Symbol"
              required={true}
              value={state?.gstUomSymbol}
              onChange={(e) => handleInputChange("gstUomSymbol", e)}
              error={state.errors["gstUomSymbol"]}
            />
          </Grid>
          <Grid  size={{ xs: 12, sm: 6 }}>
            <Input
              label="No of Decimal"
              placeholder="Enter No of Decimal"
              required={true}
              value={state?.noOfDecimal}
              onChange={(e) => handleInputChange("noOfDecimal", e)}
            />
          </Grid>

          {mode === "edit" && (
            <Grid  size={{ xs: 12, sm: 6 }}>
              <DateInput
                label="Deactivate Date"
                placeholder="Select Deactivate Date"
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
              onClick={handleCreateUOM}
            />
          </Stack>
        </Grid>
      </MainCard>
    </Grid>
  );
};

export default CreateOrEditUOM;
