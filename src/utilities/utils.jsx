import * as yup from "yup";
import ExcelJS from "exceljs";
import dayjs from "dayjs";
import store from "@/redux/store";
import Tooltip from "@mui/material/Tooltip";
import Stack from "@mui/material/Stack";
import IconButton from "../common/IconButton";
import { CloseOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { ynMap } from "./constant";

export function getColors(theme, color) {
  switch (color) {
    case "secondary":
      return theme.palette.secondary;
    case "error":
      return theme.palette.error;
    case "warning":
      return theme.palette.warning;
    case "info":
      return theme.palette.info;
    case "success":
      return theme.palette.success;
    default:
      return theme.palette.primary;
  }
}

export function getShadow(theme, shadow) {
  switch (shadow) {
    case "secondary":
      return theme.customShadows.secondary;
    case "error":
      return theme.customShadows.error;
    case "warning":
      return theme.customShadows.warning;
    case "info":
      return theme.customShadows.info;
    case "success":
      return theme.customShadows.success;
    case "primaryButton":
      return theme.customShadows.primaryButton;
    case "secondaryButton":
      return theme.customShadows.secondaryButton;
    case "errorButton":
      return theme.customShadows.errorButton;
    case "warningButton":
      return theme.customShadows.warningButton;
    case "infoButton":
      return theme.customShadows.infoButton;
    case "successButton":
      return theme.customShadows.successButton;
    default:
      return theme.customShadows.primary;
  }
}

export const getObj = (ob) => {
  const cE = Object.entries(ob).filter(
    ([_, value]) => value !== undefined && value !== null && value !== ""
  );
  const cO = Object.fromEntries(cE);
  const count = cE.length;
  return { obj: cO, count };
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function EditAction({ row, table, column }) {
  const meta = table?.options?.meta;
  const setSelectedRow = (e) => {
    meta?.setSelectedRow((old) => ({
      ...old,
      [row.id]: !old[row.id],
    }));

    if (e?.currentTarget.name === "cancel") {
      meta?.revertData(row.index, true);
    }
  };

  const handleSave = () => {
    // Call the provided onSave function
    if (meta?.onSave) {
      meta.onSave(row);
    }
    setSelectedRow();
  };

  const handleEdit = () => {
    if (meta?.onEdit) {
      meta.onEdit(row);
    }
  };

  const handleDelete = () => {
    // Call the provided onDelete function
    if (meta?.onDelete) {
      meta.onDelete(row);
    }
  };

  const r = row.original;
  const delDisable =
    r?.referenceExists || column?.columnDef?.delDisable?.(row) || false;
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      {meta?.selectedRow[row.id] && (
        <Tooltip title="Cancel">
          <IconButton
            color="error"
            name="cancel"
            onClick={() => setSelectedRow()}
          >
            <CloseOutlined />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title="Edit">
        <IconButton onClick={handleEdit} color="primary">
          <EditOutlined />
        </IconButton>
        {/* <IconButton
          color={meta?.selectedRow[row.id] ? "success" : "primary"}
          onClick={meta?.selectedRow[row.id] ? handleSave : setSelectedRow}
        >
          {meta?.selectedRow[row.id] ? <SendOutlined /> : <EditTwoTone />}
        </IconButton> */}
      </Tooltip>
      <Tooltip title="Delete">
        <IconButton
          {...(delDisable && { component: "span" })}
          aria-label="delete"
          color="error"
          onClick={handleDelete}
          disabled={delDisable}
        >
          <DeleteOutlined />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}
export const commonParams = {
  enableGrouping: false,
  enablePinning: false,
  size: 5,
};

export const parseError = (err) => {
  if (err instanceof yup.ValidationError) {
    const yupErrors = {};
    if (err?.inner?.length > 0) {
      err.inner.forEach((innerErr) => {
        yupErrors[innerErr.path] = innerErr.message;
      });
    } else if (err?.path && err?.message) {
      yupErrors[err.path] = err.message;
    }
    return yupErrors;
  } else {
    return {};
  }
};

export const formatDayjsDate = (dateObject) => {
  if (!dateObject) return null;
    const date = dayjs(dateObject);
  return date.startOf("day").format("YYYY-MM-DD");
};

export const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = dayjs(dateString);
  if (!date.isValid()) return "Invalid Time Stamp";

  return date.format("DD-MM-YYYY");
};

export const formatFullDateTime = (dateString) => {
  if (!dateString) return "";
  const d = dayjs(dateString);
  if (!d.isValid()) return "Invalid Time Stamp";
  return d.format("DD-MM-YYYY HH:mm:ss");
};

export const countByDocument = (data = [], keys = []) => {
  if (data?.length === 0 || !Array.isArray(data)) {
    return 0;
  }
  if (keys?.length === 0) {
    return data?.length;
  }
  const uniqueKeys = new Set();
  data?.forEach((item) => {
    const key = keys
      ?.map((k) => {
        const value = item[k];
        return typeof value === "string" ? value.trim() : value;
      })
      .join("_");
    uniqueKeys.add(key);
  });
  return uniqueKeys.size;
};

export function textShorter(val = "", endIndex) {
  if (!val) return null;

  const shouldTruncate = val.length > endIndex;
  const displayText = shouldTruncate ? val.substring(0, endIndex) + "..." : val;

  return shouldTruncate ? (
    <Tooltip arrow title={val}>
      <span>{displayText}</span>
    </Tooltip>
  ) : (
    <span>{displayText}</span>
  );
}

export const formatAmount = (amount) => {
  if (typeof amount !== "number") {
    return "Invalid amount";
  }
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatFinancialYear = (yearName) => {
  if (!yearName || yearName.length !== 8) {
    return yearName;
  }
  return `${yearName.slice(0, 4)}-${yearName.slice(4)}`;
};

export const calculateSumsAndGrandTotalsCurrency = (
  data,
  key = "",
  currCol = ""
) => {
  const totals = {};

  data.forEach((row) => {
    const currencySymbol = row.original[currCol] || "";
    const value = row.getValue(key);

    if (!isNaN(value)) {
      if (!totals[currencySymbol]) {
        totals[currencySymbol] = 0;
      }
      totals[currencySymbol] += value;
    }
  });

  for (const currency in totals) {
    if (totals.hasOwnProperty(currency)) {
      totals[currency] = totals[currency].toFixed(2);
    }
  }

  return totals;
};
export const calculateSumsAndGrandTotals = (data, key, type = "") => {
  let total = 0;

  data.forEach((row) => {
    const value = row.getValue(key);
    if (value === null || value === undefined || isNaN(value)) return;

    if (type === "cr" && value > 0) {
      total += Math.abs(value);
    } else if (type === "dr" && value < 0) {
      total += Math.abs(value);
    } else if (!type) {
      total += value;
    }
  });

  return new Intl.NumberFormat("en-In", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(total);
};

export const renderFooterWithCurrency = ({ table, key, currCol, titles }) => {
  const paginationRows = table?.getPaginationRowModel()?.rows || [];
  const coreRows = table?.getCoreRowModel()?.rows || [];

  const totals = calculateSumsAndGrandTotalsCurrency(
    paginationRows,
    key,
    currCol
  );

  const grandTotals = calculateSumsAndGrandTotalsCurrency(
    coreRows,
    key,
    currCol
  );

  const pageIndex = table?.getState()?.pagination?.pageIndex;
  const pageCount = table?.getPageCount();

  // Filter out currencies with non-empty values for totals and grand totals
  const validCurrencyKeys = Array.from(
    new Set([
      ...Object.keys(totals).filter((currency) => totals[currency]),
      ...Object.keys(grandTotals).filter((currency) => grandTotals[currency]),
    ])
  );

  // Generate total display content
  const totalContent = validCurrencyKeys
    .map((currency) =>
      totals[currency] ? `${currency}: ${totals[currency]}` : ""
    )
    .filter(Boolean)
    .join(", ");

  // Generate grand total display content
  const grandTotalContent = validCurrencyKeys
    .map((currency) =>
      grandTotals[currency] ? `${currency}: ${grandTotals[currency]}` : ""
    )
    .filter(Boolean)
    .join(", ");

  return (
    <>
      {totalContent && (
        <>
          <strong>{titles?.total ?? ""}</strong>
          <span>{totalContent}</span>
          <br />
          {pageIndex === pageCount - 1 && grandTotalContent && (
            <>
              <strong>{titles?.grandTotal ?? ""}</strong>
              <span>{grandTotalContent}</span>
            </>
          )}
        </>
      )}
    </>
  );
};

export const getMaxLenForAllCol = (worksheet) => {
  const maxLen = {};
  const lastRow = worksheet?.lastRow?.number;
  worksheet?.columns?.forEach((column, colIndex) => {
    const colLetter = worksheet?.getColumn(colIndex + 1)?.letter;
    for (let rowNumber = 3; rowNumber <= lastRow; rowNumber++) {
      const cell = worksheet?.getCell(rowNumber, colIndex + 1);
      if (cell?.value !== null && cell?.value !== undefined) {
        const length = cell?.value?.toString()?.length;
        if (!maxLen[colLetter] || length > maxLen[colLetter]) {
          maxLen[colLetter] = length;
        }
      }
    }
  });
  return maxLen;
};

export const renderFooterWithDifferentValue = (table, key, compareKey) => {
  const rows = table.getPaginationRowModel()?.rows || [];
  const coreRows = table.getCoreRowModel()?.rows || [];

  const uniqueRows = rows.filter((row, index) => {
    if (index === 0) return true;
    const prevRow = rows[index - 1];
    return row.original[compareKey] !== prevRow.original[compareKey];
  });

  const total = calculateSumsAndGrandTotals(uniqueRows, key);

  const uniqueCoreRows = coreRows.filter((row, index) => {
    if (index === 0) return true;
    const prevRow = coreRows[index - 1];
    return row.original[compareKey] !== prevRow.original[compareKey];
  });

  const grandTotal = calculateSumsAndGrandTotals(uniqueCoreRows, key);

  if (table.getState().pagination.pageIndex === table.getPageCount() - 1) {
    return (
      <>
        <span>{total}</span>
        <br />
        <span>{grandTotal}</span>
      </>
    );
  } else {
    return <span>{total}</span>;
  }
};

export const renderFooter = (table, key, type = "") => {
  const total = calculateSumsAndGrandTotals(
    table.getPaginationRowModel()?.rows,
    key,
    type
  );
  const grandTotal = calculateSumsAndGrandTotals(
    table.getCoreRowModel()?.rows,
    key,
    type
  );

  if (table.getState().pagination.pageIndex === table.getPageCount() - 1) {
    return (
      <>
        <span>{total}</span>
        <br />
        <span>{grandTotal}</span>
      </>
    );
  } else {
    return <span>{total}</span>;
  }
};

export function camelToTitle(str) {
  return str
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (char) => char.toUpperCase());
}

export function getDivByCode(code) {
  switch (code) {
    case "GPD":
      return "Saddlery";
    case "GPS":
      return "Shoe";
    case "GPB":
      return "Breeches";
    case "GEX":
      return "Saddlery (Old)";
    case "GES":
      return "Shoe(Old)";
    case "SRS":
      return "Breeches (Old)";
    default:
      return code;
  }
}

export function formatFilters(fl, isFRT = true) {
  const filters = [];

  const fieldMappings = [
    {
      keys: ["fDate", "tDate"],
      label: "Date",
      value: () => {
        const from = fl.fDate ? formatDate(fl.fDate) : "";
        const to = fl.tDate ? formatDate(fl.tDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fCreateDate", "tCreateDate"],
      label: "Create Date",
      value: () => {
        const from = fl.fCreateDate ? formatDate(fl.fCreateDate) : "";
        const to = fl.tCreateDate ? formatDate(fl.tCreateDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fModifyDate", "tModifyDate"],
      label: "Modified Date",
      value: () => {
        const from = fl.fModifyDate ? formatDate(fl.fModifyDate) : "";
        const to = fl.tModifyDate ? formatDate(fl.tModifyDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fOrderDate", "tOrderDate"],
      label: "Ord Date",
      value: () => {
        const from = fl.fOrderDate ? formatDate(fl.fOrderDate) : "";
        const to = fl.tOrderDate ? formatDate(fl.tOrderDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fDeliveryDate", "tDeliveryDate"],
      label: "Delivery Date",
      value: () => {
        const from = fl.fDeliveryDate ? formatDate(fl.fDeliveryDate) : "";
        const to = fl.tDeliveryDate ? formatDate(fl.tDeliveryDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fInvoiceDate", "tInvoiceDate"],
      label: "Inv Date",
      value: () => {
        const from = fl.fInvoiceDate ? formatDate(fl.fInvoiceDate) : "";
        const to = fl.tInvoiceDate ? formatDate(fl.tInvoiceDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fExFactoryDate", "tExFactoryDate"],
      label: "Ex Factory Date",
      value: () => {
        const from = fl.fExFactoryDate ? formatDate(fl.fExFactoryDate) : "";
        const to = fl.tExFactoryDate ? formatDate(fl.tExFactoryDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fBillDate", "tBillDate"],
      label: "Bill Date",
      value: () => {
        const from = fl.fBillDate ? formatDate(fl.fBillDate) : "";
        const to = fl.tBillDate ? formatDate(fl.tBillDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fDocumentDate", "tDocumentDate"],
      label: "Doc Date",
      value: () => {
        const from = fl.fDocumentDate ? formatDate(fl.fDocumentDate) : "";
        const to = fl.tDocumentDate ? formatDate(fl.tDocumentDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fFilingDate", "tFilingDate"],
      label: "Filing Date",
      value: () => {
        const from = fl.fFilingDate ? formatDate(fl.fFilingDate) : "";
        const to = fl.tFilingDate ? formatDate(fl.tFilingDate) : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["fAmount", "tAmount"],
      label: "Amount",
      value: () => {
        const from = fl.fAmount ? fl.fAmount : "";
        const to = fl.tAmount ? fl.tAmount : "";
        return `${from} to ${to}`;
      },
    },
    {
      keys: ["divisionCode"],
      label: "Division",
      value: () => {
        if (!fl.divisionCode) return "";
        const labels = fl.divisionCode
          .replace(/"/g, "")
          .split(",")
          .map((c) => c.trim())
          .map((code) => getDivByCode(code))
          .filter(Boolean);
        return labels.join(", ");
      },
    },
    {
      keys: ["reportType"],
      label: "Report Type",
      value: () => {
        if (fl.reportType === "DC") {
          if (isFRT) {
            return "Inv Date";
          } else {
            return "Document Date";
          }
        }
        if (fl.reportType === "BL") {
          if (isFRT) {
            return "Ship Bill Date";
          } else {
            return "Bill Date";
          }
        }
        if (fl.reportType === "OT") return "Outstanding";
        if (["AL", "all"].includes(fl.reportType)) return "All";
        if (fl.reportType === "EX") return "Executed";
        if (fl.reportType === "26q") return "26Q";
        if (fl.reportType === "smry") return "26Q with summary";
        if (fl.reportType === "PD") return "Normal Product";
        if (fl.reportType === "CL") return "With Color & Size";
        if (fl.reportType === "ST") return "Store + Color & Size";
        return fl.reportType?.toUpperCase();
      },
    },
    {
      keys: ["documentTypeName"],
      label: "Doc Type",
      value: () => fl.documentTypeName,
    },
    {
      keys: ["bankRefNoYesNo"],
      label: "Covering Existence",
      value: () => fl.bankRefNoYesNo,
    },
    {
      keys: ["negotiationType"],
      label: "Negotiation",
      value: () => fl.negotiationType,
    },
  ];
  const handledKeys = new Set([
    "mode",
    "PrintPgNo",
    "ResetPgNo",
    "NewPage",
    "with",
  ]);

  for (const field of fieldMappings) {
    if (field.keys.some((k) => fl[k])) {
      filters.push(`${field.label}: ${field.value()}`);
      field.keys.forEach((k) => handledKeys.add(k));
    }
  }

  ["gstMatch", "reverseCharge", "itcAvail", "gstPercentage"].forEach((key) => {
    if (fl[key]) {
      filters.push(`${camelToTitle(key)}: ${fl[key]?.toUpperCase()}`);
      handledKeys.add(key);
    }
  });

  Object.entries(fl).forEach(([key, value]) => {
    if (!handledKeys.has(key) && value !== undefined && value !== "") {
      filters.push(`${camelToTitle(key)}: ${String(value)}`);
    }
  });

  return filters.join(" | ");
}

export const getColumnLetters = (colNumber) => {
  let letters = "";
  let number = colNumber;

  while (number > 0) {
    let remainder = (number - 1) % 26;
    letters = String.fromCharCode(65 + remainder) + letters;
    number = Math.floor((number - 1) / 26);
  }

  return letters;
};

export function setMergedTitleCell(
  worksheet,
  { sc = "A1", ec, al = "left", val = "SB International" } = {}
) {
  if (!worksheet || !ec) {
    throw new Error("worksheet and endCell are required.");
  }

  worksheet.mergeCells(`${sc}:${ec}`);
  const cell = worksheet.getCell(sc);
  cell.value = val;
  cell.font = { bold: true, size: 13 };
  cell.alignment = { wrapText: true, vertical: "middle", horizontal: al };
}

export const handleExport = async (
  title = "",
  columns = [],
  data = [],
  filters = {},
  idKey = ""
) => {
  const isDate = (k) => k.toUpperCase().includes("DATE");
  const isBool = (val) => ["Y", "N"].includes(String(val).toUpperCase());

  const visCols = store.getState().common.visibleCols;
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(title);
  const headers = columns
    .filter((col) => !col?.disable)
    .map((col) => col.header);

  const allColumns = columns
    .filter((col) => !col?.disable)
    .map((col) => ({ key: col.accessorKey }));

  const columnLetters = getColumnLetters(visCols.length);
  const headerRow = worksheet.getRow(5);
  headerRow.font = { bold: true };
  headerRow.alignment = { vertical: "middle" };
  const headersToExp = [
    "Sr No",
    ...headers.filter((acc, i) =>
      visCols.some((col) => col.key === allColumns[i].key)
    ),
  ];

  headerRow.values = headersToExp;

  const filteredColumns = [
    { key: "srNo" },
    ...allColumns.filter((col) =>
      visCols.some((visibleCol) => visibleCol.key === col.key)
    ),
  ];
  worksheet.columns = filteredColumns;
  let lastId = "";
  let currentSrNo = 0;
  data?.forEach((row) => {
    if (row[idKey] !== lastId) {
      lastId = row[idKey];
      currentSrNo++;
    }
    let rowData = { srNo: currentSrNo };
    filteredColumns.forEach((col) => {
      const value = row[col.key];
      if (col.key === "srNo") {
        rowData[col.key] = currentSrNo;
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
    val: `${title} As on ${formatFullDateTime(new Date())}${
      getObj(filters).count > 0
        ? `    (${formatFilters(getObj(filters).obj)})`
        : ""
    }`,
  });
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${title} ${formatFullDateTime(new Date())}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// export const updateRsNo = (array,initialLength=0) => {
//   const allZero = array.every((item) => item.rsNo === 0);
//   let rsCounter = allZero
//     ? initialLength
//     : array.reduce((max, curr) => (curr.rsNo > max ? curr.rsNo : max), 0);

//   return array.map((item) => {
//     if (item.rsNo === 0) {
//       rsCounter += 1;
//       return { ...item, rsNo: rsCounter };
//     }
//     return item;
//   });
// };

export const updateRsNo = (array, initialLength = 0) => {
  // Step 1: Sort by fsNo
  const sorted = [...array].sort((a, b) => a.fsNo - b.fsNo);

  // Step 2: Reassign fsNo from 1 to n
  const withUpdatedFsNo = sorted.map((item, index) => ({
    ...item,
    fsNo: index + 1,
  }));

  // Step 3: Update rsNo where it is 0
  let rsCounter = withUpdatedFsNo.reduce(
    (max, curr) => (curr.rsNo > max ? curr.rsNo : max),
    initialLength
  );

  const final = withUpdatedFsNo.map((item) => {
    if (item.rsNo === 0) {
      rsCounter += 1;
      return { ...item, rsNo: rsCounter };
    }
    return item;
  });

  return final;
};

export function safeNumFormat(value, decimals = 0) {
  if (value == null || isNaN(value)) return value;
  const num = Number(value);
  return num.toFixed(decimals);
}

export function fixedNoRound(value, decimals = 2, padZeros = true) {
  if (value == null || value === "") return "";
  const [intPart, decPart = ""] = String(value).split(".");
  let truncated = decPart.slice(0, decimals);
  if (padZeros) truncated = truncated.padEnd(decimals, "0");
  return decimals > 0 ? `${intPart}.${truncated}` : intPart;
}

export const calcNetRate = (row, dec = 2) => {
  const rate = parseFloat(row.productRate) || 0;
  const discount = parseFloat(row.discountPercentage) || 0;
  const cgst = parseFloat(row.cgstPercentage) || 0;
  const sgst = parseFloat(row.sgstPercentage) || 0;

  const discounted = rate - (rate * discount) / 100;
  const tax = rate * ((cgst + sgst) / 100);
  const netRate = discounted + tax;
  return netRate.toFixed(dec);
};

export const getTotalByKey = (arr, key) => {
  if (!Array.isArray(arr)) return 0;
  return arr.reduce((total, obj) => {
    const val = parseFloat(obj[key]) || 0; // ensure numeric
    return total + val;
  }, 0);
};

export const isValidDate = (d) => {
  const parsed = dayjs(d, "YYYY-MM-DD", true);
  if (!parsed.isValid()) return false;

  const year = parsed.year();
  return year >= 1900 && year <= 2100;
};