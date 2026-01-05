/**
 * UploadBtn Component
 * File upload button with optional image preview functionality.
 * Supports file type restrictions and custom styling variants.
 * Shows uploaded file preview with remove option for images.
 * Callback triggered with file data on upload.
 */

import React, { useRef, useState } from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";

import { CloudUploadOutlined, CloseOutlined } from "@ant-design/icons";

const UploadBtn = ({
  onFileUpload,
  title = "Upload File",
  allowedFileTypes = "*/*",
  variantType = "outlined",
  withPreview = false,
}) => {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const primaryColors = [
    "#EEEDFC",
    "#D5D1F8",
    "#B9B2F3",
    "#9C93EE",
    "#877CEA",
    "#7265E6",
    "#6A5DE3",
    "#5F53DF",
    "#5549DB",
    "#4237D5",
  ];

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      if (onFileUpload) {
        onFileUpload(file);
      }
      if (file.type.startsWith("image/")) {
        const fileReader = new FileReader();
        fileReader.onloadend = () => {
          setPreviewUrl(fileReader.result);
        };
        fileReader.readAsDataURL(file);
      }
    }

    event.target.value = null;
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (onFileUpload) {
      onFileUpload(null);
    }
  };

  const getButtonStyles = () => {
    switch (variantType) {
      case "gradient":
        return {
          background: `linear-gradient(45deg, ${primaryColors[5]} 30%, ${primaryColors[8]} 90%)`,
          color: "white",
          boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
          "&:hover": {
            background: `linear-gradient(45deg, ${primaryColors[7]} 30%, ${primaryColors[9]} 90%)`,
            transform: "scale(1.05)",
            boxShadow: "0 6px 15px rgba(0, 0, 0, 0.3)",
          },
          "&:focus": {
            outline: "none",
            boxShadow: `0 0 0 3px rgba(114, 101, 230, 0.4)`, // Derived from primaryColors[5]
          },
        };
      case "outlined":
        return {
          background: "transparent",
          color: primaryColors[7], // #5F53DF
          border: `2px solid ${primaryColors[7]}`,
          boxShadow: "none",
          "&:hover": {
            background: primaryColors[0], // #EEEDFC
            borderColor: primaryColors[8],
            color: primaryColors[8],
            transform: "scale(1.05)",
            boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
          },
          "&:focus": {
            outline: "none",
            boxShadow: `0 0 0 3px rgba(95, 83, 223, 0.2)`, // Derived from primaryColors[7]
          },
        };
      case "contained":
      default:
        return {
          bgcolor: primaryColors[6], // #6A5DE3
          color: "white",
          boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
          "&:hover": {
            bgcolor: primaryColors[7], // #5F53DF
            transform: "scale(1.05)",
            boxShadow: "0 6px 15px rgba(0, 0, 0, 0.3)",
          },
          "&:focus": {
            outline: "none",
            boxShadow: `0 0 0 3px rgba(106, 93, 227, 0.4)`,
          },
        };
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: previewUrl ? "row" : "column",
        alignItems: "center",
        p: 3,
        fontFamily: "Inter, sans-serif",
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={allowedFileTypes}
        style={{ display: "none" }}
      />
      <Button
        variant="contained"
        onClick={handleButtonClick}
        startIcon={<CloudUploadOutlined />}
        sx={{
          minWidth: 220,
          //   padding: "12px 24px",
          borderRadius: "30px",
          fontWeight: "bold",
          fontSize: "1rem",
          transition:
            "transform 0.3s ease-in-out, background 0.3s ease-in-out, box-shadow 0.3s ease-in-out, border-color 0.3s ease-in-out, color 0.3s ease-in-out",
          ...getButtonStyles(),
        }}
      >
        {title}
      </Button>

      {selectedFile && previewUrl && withPreview && (
        <Box
          sx={{
            textAlign: "center",
            position: "relative",
            "&:hover .preview-image": {
              transform: "scale(1.5)",
            },
          }}
        >
          <img
            src={previewUrl}
            alt="preview"
            style={{
              maxWidth: "150px",
              maxHeight: "150px",
              objectFit: "contain",
              transition: "transform 0.3s ease-in-out",
            }}
            className="preview-image"
          />
          <IconButton
            onClick={handleClearFile}
            sx={{
              position: "absolute",
              top: "5px",
              right: "5px",
              bgcolor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background for the icon
              color: "white",
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.7)", // Darker on hover
              },
            }}
          >
            <CloseOutlined />
          </IconButton>
        </Box>
      )}

      {/* Optional instructions/info text */}
      {!selectedFile && (
        <Typography variant="caption" sx={{ color: "text.disabled", mt: 2 }}>
          Click the button above to select a file.
        </Typography>
      )}
    </Box>
  );
};

export default UploadBtn;
