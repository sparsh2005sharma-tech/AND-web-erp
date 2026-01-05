import React, { useState } from "react";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";

import {
  MainCard,
  Input,
  DateInput,
  Btn,
  AddDivision,
} from "@/common";
import { formatDayjsDate } from "@/utilities/utils";

const initialState = {
  msterClass: "",
  leather: "",
  color: "",
  thickness: "",
  deactivateDate: "",
  division: {},
  divisions: [],
};

const CreateOrEditMasterClassSpecification = ({ mode = "edit" }) => {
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
        <Grid  size={{ xs: 12 }}>
          <Input
            value={state.msterClass}
            placeholder="Master Class"
            required={true}
            onChange={(e) => handleInputChange("msterClass", e)}
          />
        </Grid>
        <Grid  size={{ xs: 12 }}>
          <Input
            value={state.leather}
            placeholder="Leather"
            required={true}
            onChange={(e) => handleInputChange("leather", e)}
          />
        </Grid>
        <Grid
          
          size={{ xs: 12 }}
          sx={{
            display: "flex",
            flexDirection: { md: "row" },
            gap: 1,
          }}
        >
          <Input
            value={state.color}
            placeholder="Color"
            required={true}
            onChange={(e) => handleInputChange("color", e)}
          />
          <Input
            value={state.leather}
            placeholder="Leather"
            required={true}
            onChange={(e) => handleInputChange("leather", e)}
          />
        </Grid>

        <Grid  size={{ md: 6, sm: 12, xs: 12 }}>
          {mode === "edit" && (
            <DateInput
              placeholder="Deactivate Date"
              onChange={(e) => handleInputChange("deactivateDate", e)}
            />
          )}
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

export default CreateOrEditMasterClassSpecification;
