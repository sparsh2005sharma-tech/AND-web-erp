import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { GlobalStyles, localStorageKeys } from "@/utilities/constant";

const initialState = {
  name: "",
  alias: "",
  group: "",
  rermark: "",
  deactivateDate: "",
  division: {},
  divisions: [],
};

const CreateOrEditCostCenter = () => {
  const navigate = useNavigate();
  const { mode = "create" } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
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
      case "group":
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
    <Grid
      
      xs={12}
      container
      justifyContent="center"
      alignItems="center"
      sx={GlobalStyles.grid}
    >
      <Grid >
        <MainCard sx={GlobalStyles.card}>
          <Grid container spacing={1}>
            <Grid
              
              size={{ xs: 12 }}
              sx={GlobalStyles.gridItem.non_responsive}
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
            </Grid>
            <Grid
              
              size={{ xs: 12, sm: 6 }}
              display={mode === "edit" ? "block" : "none"}
            >
              <DateInput
                placeholder="Deactivate Date"
                onChange={(e) => handleInputChange("deactivateDate", e)}
              />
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
            <Btn
              title="cancel"
              onClick={() => navigate(-1)}
              variant="outlined"
            />
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditCostCenter;
