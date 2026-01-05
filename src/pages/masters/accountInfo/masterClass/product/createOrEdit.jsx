import React, { useState } from "react";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import {
  MainCard,
  Input,
  DateInput,
  Btn,
  AddDivision,
  RadioGroup,
} from "@/common";
import { formatDayjsDate } from "@/utilities/utils";

const initialState = {
  name: "",
  alias: "",
  prnOrd: "",
  type: "raw_material",
  deactivateDate: "",
  division: {},
  divisions: [],
};

const CreateOrEditMasterClassProduct = ({ mode = "edit" }) => {
  const [state, setState] = useState(initialState);

  const handleAddDivision = () => {
    if (!state.division) return;
    const isDuplicate = state.divisions.some(
      (division) => division.id === state.division.id
    );
    if (isDuplicate) {
      alert("Division already exists.");
      return;
    }
    if (state.division) {
      setState({
        ...state,
        divisions: [...state.divisions, state.division],
        division: "",
      });
    }
  };

  const handleRemoveDivision = (index) => {
    setState({
      ...state,
      divisions: state.divisions.filter((_, i) => i !== index),
    });
  };

  const handleInputChange = (key, e) => {
    let val = "";
    switch (key) {
      case "division":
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

  return (
    <MainCard sx={{ px: { md: 30, sm: 7, xs: 2 } }}>
      <Grid container spacing={1}>
        <Grid
          
          size={{ xs: 12 }}
          sx={{ display: "flex", flexDirection: "row", gap: 1 }}
        >
          <Input
            value={state.name}
            placeholder="Name"
            required={true}
            onChange={(e) => handleInputChange("name", e)}
          />
          <Input
            value={state.alias}
            placeholder="Alias"
            required={true}
            onChange={(e) => handleInputChange("alias", e)}
          />
          <Input
            value={state.prnOrd}
            type="number"
            placeholder="Prn. Ord."
            required={true}
            onChange={(e) => handleInputChange("prnOrd", e)}
          />
        </Grid>
        <Grid
          container
          
          size={{ xs: 12 }}
          sx={{
            display: "flex",
            flexDirection: { md: "row", sm: "column" },
            gap: 1,
            alignItems: { md: "center", sm: "" },
          }}
        >
          <Grid  size={{ lg: 8 }} display="flex">
            <RadioGroup
              title="Type"
              initialValue="raw_material"
              options={[
                { label: "Raw Material", value: "raw_material" },
                { label: "Service", value: "service" },
                { label: "Finished", value: "finished" },
                { label: "Fixed Asset", value: "fixed_asset" },
                { label: "Semi-Finished", value: "semi_finished" },
              ]}
              onChange={(e) => handleInputChange("type", e)}
              sx={{ width: "100%" }}
            />
          </Grid>
          <Grid
            
            size={{ lg: 4, md: 6, sm: 12, xs: 12 }}
            display="flex"
            mt={{ lg: 1 }}
          >
            {mode === "edit" && (
              <DateInput
                placeholder="Deactivate Date"
                onChange={(e) => handleInputChange("deactivateDate", e)}
              />
            )}
          </Grid>
        </Grid>
      </Grid>
      <AddDivision
        divisions={state.divisions}
        division={state.division}
        onChange={(e) => handleInputChange("division", e)}
        onAddDivision={handleAddDivision}
        onEditDivision={(index) =>
          console.log("Edit Division", state.divisions[index])
        }
        onRemoveDivision={(i) => handleRemoveDivision(i)}
      />
      <Stack direction="row" spacing={3} width="70%" margin="0 auto">
        <Btn title={mode === "create" ? "Create" : "Update"} />
        <Btn title="cancel" onClick={() => navigate(-1)} variant="outlined" />
      </Stack>
    </MainCard>
  );
};

export default CreateOrEditMasterClassProduct;
