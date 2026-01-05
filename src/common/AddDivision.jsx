/**
 * AddDivision Component
 * -------------------------------------------------------
 * This component is used to:
 * - Add new divisions
 * - Edit existing divisions
 * - Delete divisions
 * - Prevent duplicate divisions
 *
 * It works like a small ERP sub-table inside a form.
 */

import React, { useEffect, useState } from "react";

// MUI table components
import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Stack,
} from "@mui/material";

// Icons
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

// Custom common components
import MainCard from "./MainCard";
import AutoComplete from "./autocomplete";
import Btn from "./btn";
import IconButton from "./IconButton";

// API hooks
import { useGenerateEntryIdMutation } from "@/services/globalServices";
import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";

// Redux
import { useDispatch } from "react-redux";
import { setLoader, showToast } from "@/redux/slices/commonSlice";

/**
 * Props:
 * title        → Card title
 * value        → Divisions coming from parent component
 * onAddDivision→ Callback to send updated divisions to parent
 */
const AddDivision = ({
  title = "Divisions",
  value = [],
  onAddDivision = () => {},
}) => {
  const dispatch = useDispatch();

  // Index of row which is currently being edited
  const [editIndex, setEditIndex] = useState(null);

  // DivisionId selected while editing
  const [editDivisionId, setEditDivisionId] = useState(null);

  // DivisionId selected while adding new division
  const [divisionId, setDivisionId] = useState(null);

  // Local state to manage divisions list
  const [divisions, setDivisions] = useState([]);

  // API mutation to generate unique EntryId
  const [generateEntryId] = useGenerateEntryIdMutation();

  // API query to get division dropdown list
  const { data } = useGetDivisionCboQuery();

  /**
   * Sync local state with parent value
   * Runs whenever `value` changes
   */
  useEffect(() => {
    if (Array.isArray(value) && value.length > 0) {
      let serial = 1;

      // Add running serial number only when reference exists
      const updatedDivisions = value.map((div) => ({
        ...div,
        RsNo: div.referenceExists ? serial++ : 0,
      }));

      setDivisions(updatedDivisions);
    } else {
      setDivisions([]);
    }
  }, [value]);

  /**
   * Add new division
   */
  const handleAddDivision = async () => {
    // Check if division already exists
    const exists = divisions.some(
      (entry) => entry.DivisionId === divisionId
    );

    if (exists) {
      dispatch(
        showToast({
          message: "This Division is already added!",
          alert: { variant: "filled", color: "error" },
        })
      );
      return;
    }

    dispatch(setLoader(true));

    try {
      // Generate unique EntryId from backend
      const res = await generateEntryId();

      const newDivision = {
        EntryId: res?.data ?? "",
        FsNo: divisions.length + 1, // Front serial number
        DivisionId: divisionId,
        RsNo: 0,
      };

      // Update local state and send to parent
      setDivisions((prev) => {
        const updated = [...prev, newDivision];
        onAddDivision(updated);
        return updated;
      });

      // Clear add dropdown
      setDivisionId(null);
    } catch (error) {
      dispatch(
        showToast({
          message: error?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } finally {
      dispatch(setLoader(false));
    }
  };

  /**
   * Enable edit mode for a row
   */
  const handleEdit = (divisionId, index) => {
    setEditDivisionId(divisionId);
    setEditIndex(index);
  };

  /**
   * Remove division from list
   */
  const handleRemove = (index) => {
    setDivisions((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      onAddDivision(updated);
      return updated;
    });
  };

  /**
   * Save edited division
   */
  const handleSave = (index) => {
    if (editDivisionId) {
      // Prevent duplicate while editing
      const isDuplicate = divisions.some(
        (division, idx) =>
          division.DivisionId === editDivisionId && idx !== index
      );

      if (isDuplicate) {
        dispatch(
          showToast({
            message: "This Division is already added!",
            alert: { variant: "filled", color: "error" },
          })
        );
        return;
      }

      setDivisions((prev) => {
        const updated = prev.map((division, i) =>
          i === index
            ? { ...division, DivisionId: editDivisionId }
            : division
        );
        onAddDivision(updated);
        return updated;
      });
    }

    // Exit edit mode
    setEditDivisionId(null);
    setEditIndex(null);
  };

  return (
    <MainCard title={title}>
      <TableContainer>
        <Table>
          {/* Table Header */}
          <TableHead>
            <TableRow>
              <TableCell sx={styles.tCell}>Division</TableCell>
              <TableCell align="center" sx={styles.tCell}>
                Action
              </TableCell>
            </TableRow>
          </TableHead>

          {/* Table Body */}
          <TableBody>
            {divisions.map((division, index) => (
              <TableRow key={division.EntryId}>
                {/* Division Column */}
                <TableCell sx={styles.tCell}>
                  {editIndex === index ? (
                    // Edit mode dropdown
                    <AutoComplete
                      label="Division"
                      placeholder="Select Division"
                      value={editDivisionId}
                      data={data}
                      onChange={(e) => setEditDivisionId(e)}
                    />
                  ) : (
                    // Display mode
                    data?.find((d) => d.id === division.DivisionId)?.name ?? ""
                  )}
                </TableCell>

                {/* Action Column */}
                <TableCell align="center" sx={styles.tCell}>
                  {editIndex !== index ? (
                    <Stack direction="row" spacing={1} justifyContent="center">
                      {/* Edit Button */}
                      <IconButton
                        color="primary"
                        onClick={() =>
                          handleEdit(division.DivisionId, index)
                        }
                      >
                        <EditOutlined style={styles.icon} />
                      </IconButton>

                      {/* Delete Button */}
                      <IconButton
                        color="error"
                        onClick={() => handleRemove(index)}
                        disabled={division.referenceExists}
                      >
                        <DeleteOutlined style={styles.icon} />
                      </IconButton>
                    </Stack>
                  ) : (
                    // Save Button
                    <Btn
                      title="Save"
                      variant="text"
                      onClick={() => handleSave(index)}
                    />
                  )}
                </TableCell>
              </TableRow>
            ))}

            {/* Add New Division Row */}
            <TableRow>
              <TableCell sx={styles.tCell}>
                <AutoComplete
                  placeholder="Select Division"
                  value={divisionId}
                  data={data}
                  onChange={(e) => setDivisionId(e)}
                />
              </TableCell>

              <TableCell align="center" sx={styles.tCell}>
                <Btn
                  title="Add"
                  variant="outlined"
                  startIcon={<PlusOutlined />}
                  onClick={handleAddDivision}
                  disabled={!divisionId}
                />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </MainCard>
  );
};

export default React.memo(AddDivision);

/**
 * Styles
 */
const styles = {
  icon: {
    fontSize: "16px",
  },
  tCell: {
    "&.MuiTableCell-root": {
      padding: "10px",
    },
  },
};
