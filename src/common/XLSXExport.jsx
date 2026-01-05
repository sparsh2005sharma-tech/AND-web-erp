/**
 * XLSXExport Component
 * Clickable Excel icon button for triggering XLSX data export.
 * Theme-aware styling with tooltip for user guidance.
 * Triggers parent callback for actual export logic.
 */

import { useTheme } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";
import ExcelIcon from "../assets/png/excel-icon.png";

export default function XLSXExport(props) {
  const { onClick = () => {} } = props;
  const theme = useTheme();

  return (
    <Tooltip title="XLSX Export">
      <img
        src={ExcelIcon}
        alt="XLSX Export"
        onClick={onClick}
        style={{
          width: "23px",
          height: "23px",
          cursor: "pointer",
          color: theme.palette.text.secondary,
          marginRight: -10,
          filter: 'invert(35%) sepia(75%) saturate(555%) hue-rotate(90deg) brightness(90%) contrast(85%)',
        }}
      />
    </Tooltip>
  );
}
