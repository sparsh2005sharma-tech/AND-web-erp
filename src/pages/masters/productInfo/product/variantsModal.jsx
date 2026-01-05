import React, { useState } from "react";
import {
  Stack,
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
  Grid,
  Paper,
  Typography,
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  DialogActions,
} from "@mui/material";
import { Title, AutoComplete, Btn } from "@/common";
import { CloseOutlined, DeleteOutlined } from "@ant-design/icons";

const DUMMY_COLORS = [
  { label: "Red", id: "red" },
  { label: "Blue", id: "blue" },
  { label: "Green", id: "green" },
  { label: "Black", id: "black" },
  { label: "White", id: "white" },
];

const DUMMY_SIZES = [
  { label: "Small", id: "S" },
  { label: "Medium", id: "M" },
  { label: "Large", id: "L" },
  { label: "XL", id: "XL" },
  { label: "XXL", id: "XXL" },
];

const VariantsModal = ({
  isOpen = false,
  productName = "T-Shirt",
  onClose = () => {},
  onSave = () => {},
}) => {
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [variants, setVariants] = useState([]);

  const handleGenerate = () => {
    const newVariants = [];

    colors.forEach((color) => {
      sizes.forEach((size) => {
        newVariants.push({
          color,
          size,
          itemName: `${productName} ${color} ${size}`,
        });
      });
    });

    setVariants(newVariants);
  };

  const handleSave = () => {
    onSave(variants);
    onClose();
  };

  return (
    <Dialog open={isOpen} fullWidth maxWidth="md" >
      <DialogTitle
        sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Title title="Add Product Variants" titleStyle={{ color: "black" }} />
        <CloseOutlined onClick={onClose} style={{ cursor: "pointer" }} />
      </DialogTitle>

      <DialogContent>
        <Stack direction="row" spacing={2} mt={1} mb={2}>
          <AutoComplete
            label="Colors"
            multiple={true}
            data={DUMMY_COLORS}
            tagLimit={2}
            value={colors}
            labelKey="label"
            onChange={(e) => setColors(e)}
          />
          <AutoComplete
            label="Sizes"
            multiple={true}
            data={DUMMY_SIZES}
            tagLimit={2}
            value={sizes}
            labelKey="label"
            onChange={(e) => setSizes(e)}
          />
          <Button
            variant="contained"
            color="success"
            sx={{ width: "fit-content", px: 4 }}
            onClick={handleGenerate}
            disabled={colors.length === 0 || sizes.length === 0}
          >
            Generate
          </Button>
        </Stack>

        <Box mt={3}>
          <Typography variant="h6" gutterBottom>
            Generated Variants
          </Typography>

          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ maxHeight: "6  0vh", overflowY: "auto" }}
          >
            <Table size="small">
              <TableHead className="sticky-header">
                <TableRow>
                  <TableCell>
                    <strong>Color</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Size</strong>
                  </TableCell>
                  <TableCell>
                    <strong align="center">Item Name</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Action</strong>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {variants.map((variant, index) => (
                  <TableRow key={index}>
                    <TableCell>{variant.color}</TableCell>
                    <TableCell>{variant.size}</TableCell>
                    <TableCell align="center">
                      <TextField
                        fullWidth
                        // size="small"
                        variant="outlined"
                        value={variant.itemName}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[index].itemName = e.target.value;
                          setVariants(updated);
                        }}
                        // InputProps={{
                        //   sx: {
                        //     "& .MuiOutlinedInput-notchedOutline": {
                        //       border: "none",
                        //     },
                        //     "&:hover .MuiOutlinedInput-notchedOutline": {
                        //       border: "none",
                        //     },
                        //     "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        //       border: "none",
                        //     },
                        //   },
                        // }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        startIcon={<DeleteOutlined />}
                        color="error"
                        onClick={() => {
                          const updated = variants.filter(
                            (_, i) => i !== index
                          );
                          setVariants(updated);
                        }}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          variant="contained"
          onClick={onClose}
          className="shadow-md"
          sx={{
            backgroundColor: "rgb(209 213 219 / 1)",
            color: "rgb(31 41 55 / 1)",
            fontWeight: 500,
            px: 3,
            transitionProperty:
              "color, background-color, border-color, text-decoration-color, fill, stroke, -webkit-text-decoration-color",
            transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
            transitionDuration: "200ms",
            "&:hover": {
              backgroundColor: "rgb(180 185 193 / 1)",
            },
          }}
        >
          Cnacel
        </Button>

        <Button
          variant="contained"
          //   disabled={isDisabled}
          onClick={handleSave}
          className="shadow-md"
          sx={{
            backgroundColor: "rgb(37 99 235 / 1)",
            color: "rgb(255 255 255 / 1)",
            fontWeight: 500,
            px: 3,
            py: 1.25,
            transitionProperty:
              "color, background-color, border-color, text-decoration-color, fill, stroke, -webkit-text-decoration-color",
            transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
            transitionDuration: "200ms",
            "&:hover": {
              backgroundColor: "rgb(30 64 175 / 1)",
            },
            "&:disabled": {
              opacity: 0.5,
              cursor: "not-allowed",
              backgroundColor: "rgb(37 99 235 / 1)",
              color: "rgb(255 255 255 / 0.6)",
            },
          }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VariantsModal;
