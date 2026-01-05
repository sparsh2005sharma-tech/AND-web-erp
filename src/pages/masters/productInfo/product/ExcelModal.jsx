import React, { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import { RadioGroup } from "@/common";
import {
  formatDate,
  formatFilters,
  formatFullDateTime,
  getColumnLetters,
  getMaxLenForAllCol,
  getObj,
  setMergedTitleCell,
} from "@/utilities/utils";
import { ProductInfoApi } from "@/services";
import { ynMap } from "@/utilities/constant";

const ExcelModal = ({
  isOpen = false,
  onClose = () => {},
  filters = {},
  data = [],
}) => {
  const dispatch = useDispatch();
  const [reportType, setReportType] = useState("PD");

  const columns = useMemo(
    () => [
      { key: "srNo", header: "Sr No" },
      { key: "divisionName", header: "Division", disable: reportType !== "ST" },
      { key: "storeName", header: "Store", disable: reportType !== "ST" },
      { key: "productName", header: "Name" },
      { key: "productAlia", header: "Alias" },
      { key: "productGroupName", header: "Group" },
      { key: "productClass", header: "Class" },
      { key: "itemName", header: "Item Name", disable: !["ST", "CL"].includes(reportType) },
      { key: "itemCode", header: "Item Code", disable: !["ST", "CL"].includes(reportType) },
      { key: "colourName", header: "Color", disable: !["ST", "CL"].includes(reportType) },
      { key: "sizeName", header: "Size", disable: !["ST", "CL"].includes(reportType) },
      { key: "uom", header: "Uom (Primary/Sec)" },
      { key: "commodityName", header: "Commodity" },
      { key: "levels", header: "Levels (Min-Max)" },
      { key: "masterRate", header: "Master Rate" },
      { key: "productMRP", header: "Mrp" },
      { key: "productDescriptionEnglish", header: "Description" },
      { key: "productDescriptionHindi", header: "Description (Hindi)" },
      { key: "createDate", header: "Created At" },
      { key: "createBy", header: "Created By" },
      { key: "modifyDate", header: "Modified At" },
      { key: "modifyBy", header: "Modified By" },
    ],
    [reportType]
  );

  const handleExport = async () => {
  const ExcelJS = await import("exceljs/dist/exceljs.min.js");
    const isDate = (k) => k.toUpperCase().includes("DATE");
    const isBool = (val) => ["Y", "N"].includes(String(val).toUpperCase());
    const uf = { ...filters, reportType };
    let res = data;
    if (reportType !== "PD") {
      res = await dispatch(
        ProductInfoApi.endpoints.getProduct.initiate(getObj(uf).obj)
      ).unwrap();
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Product Master");
    const headers = columns
      .filter((col) => !col?.disable)
      .map((col) => col.header);

    const allColumns = columns
      .filter((col) => !col?.disable)
      .map((col) => ({ key: col.key }));

    const columnLetters = getColumnLetters(allColumns.length);
    const headerRow = worksheet.getRow(5);
    headerRow.font = { bold: true };
    headerRow.alignment = { vertical: "middle" };
    headerRow.values = headers;
    worksheet.columns = allColumns;

    let lastId = "";
    let currentSrNo = 0;
    res?.forEach((row) => {
      if (row["productId"] !== lastId) {
        lastId = row["productId"];
        currentSrNo++;
      }
      let rowData = { srNo: currentSrNo };
      allColumns.forEach((col) => {
        const value = row[col.key];
        if (col.key === "srNo") {
          rowData[col.key] = currentSrNo;
        } else if (col.key === "uom") {
          rowData[col.key] =
            `${row["uomNameMain"]}/${row["uomNameSub"]}` || "";
        } else if (col.key === "levels") {
          rowData[col.key] =
            `${row["minimumLevel"]}/${row["maximumLevel"]}` || "";
        } else if (isDate(col.key)) {
          rowData[col.key] = formatDate(value);
        } else if (isBool(value)) {
          rowData[col.key] = ynMap[value] || "";
        } else {
          rowData[col.key] = value;
        }
      });
      worksheet.addRow(rowData);
    });

    const maxLengths = getMaxLenForAllCol(worksheet);
    Object.keys(maxLengths).forEach((colLetter) => {
      const colIndex = worksheet.getColumn(colLetter)?.number;
      worksheet.getColumn(colIndex).width = maxLengths[colLetter];
    });
    worksheet.eachRow({ includeEmpty: true }, (row) => {
      row.eachCell({ includeEmpty: true }, (cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });
    setMergedTitleCell(worksheet, { ec: `${columnLetters}2`, al: "center" });
    setMergedTitleCell(worksheet, {
      sc: "A3",
      ec: `${columnLetters}4`,
      val: `Product Master As on ${formatFullDateTime(new Date())}${
        Object.keys(uf).length > 0 ? `    (${formatFilters(uf)})` : ""
      }`,
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `Product Master ${formatFullDateTime(new Date())}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onClose();
  };

  return (
    <Dialog open={isOpen} onClose={onClose}>
      <DialogTitle>Excel Export Type</DialogTitle>
      <DialogContent>
        <RadioGroup
          title="Export Type"
          initialValue="PD"
          options={[
            { label: "Normal Product", value: "PD" },
            { label: "With Color & Size", value: "CL" },
            { label: "Store + Color & Size", value: "ST" },
          ]}
          onChange={(e) => setReportType(e.target.value)}
        />
      </DialogContent>
      <DialogActions sx={{ padding: "16px" }}>
        <Button variant="outlined" color="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={() => handleExport()}
        >
          Export
        </Button>
      </DialogActions>
    </Dialog>
  );
};
export default ExcelModal;
