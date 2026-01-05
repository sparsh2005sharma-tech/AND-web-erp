import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
} from "@mui/material";
import { ulid } from "ulid";
import { AddOutlined, DeleteOutline } from "@mui/icons-material";
import { AutoComplete, Btn, Input, SimpleBarScroll, Title } from "@/common";
import { useGetPOPrdItemsByPrdIdQuery } from "@/services/purchaseServices";
import { fixedNoRound, getObj } from "@/utilities/utils";

// ======= Helper to Create Row =======
const createEmptyRow = (fsNo = 1) => ({
  fsNo,
  productId: null,
  itemId: null,
  selectedItem: null,
  qty: 0,
  qtys: 0,
  basicRate: 0,
  discountPercentage: 0,
  discountAmount: 0,
  itemRate: 0, // purchase rate
  ratePerUom: "",
  cgstPercentage: 0,
  cgstAmount: 0,
  sgstPercentage: 0,
  sgstAmount: 0,
  igstPercentage: 0,
  igstAmount: 0,
  itemAmount: 0,
  productRemark: "",
  tempId: ulid(),
  fetchItem: false,
});

// ======= Calculation Utility =======
const computeRowValues = (row, isIntraState, dec, uom) => {
  const rate = parseFloat(row.basicRate) || 0;
  const dis = parseFloat(row.discountPercentage) || 0;
  const cgst = parseFloat(row.cgstPercentage) || 0;
  const sgst = parseFloat(row.sgstPercentage) || 0;
  const qty = parseFloat(row.qty) || 0;
  const qtys = parseFloat(row.qtys) || 0;
console.log("Q",qty,qtys)
  const totalQty = uom === "P" ? qty : qtys || 0;
  // Step 1: Discount on rate
  const discountAmtPerUnit = (rate * dis) / 100;

  // Step 2: Purchase rate per unit (after discount)
  const purchaseRate = rate - discountAmtPerUnit;

  // Step 3: Taxable amount (on quantity)
  const itemAmount = purchaseRate * totalQty;

  // Step 4: GST calculation on taxable amount
  let cgstAmt = 0,
    sgstAmt = 0,
    igstAmt = 0,
    igst = 0;

  if (isIntraState) {
    cgstAmt = (itemAmount * cgst) / 100;
    sgstAmt = (itemAmount * sgst) / 100;
  } else {
    igst = cgst + sgst;
    igstAmt = (itemAmount * igst) / 100;
  }

  // Step 5: Total amount including taxes
  const totalAmount = itemAmount + cgstAmt + sgstAmt + igstAmt;

  return {
    discountAmount: fixedNoRound(discountAmtPerUnit, dec),
    itemRate: fixedNoRound(purchaseRate, dec),
    cgstAmount: fixedNoRound(cgstAmt, dec),
    sgstAmount: fixedNoRound(sgstAmt, dec),
    igstPercentage: fixedNoRound(igst, 2),
    igstAmount: fixedNoRound(igstAmt, dec),
    itemAmount: fixedNoRound(itemAmount, dec),
    totalAmount: fixedNoRound(totalAmount, dec),
  };
};

export const summarizeRows = (rows, dec, prd = {}) => {
  const summary = {};
  const isPrd = getObj(prd).length > 0;
  rows.forEach((row) => {
    if (!row.productId) return;
    const pid = row.productId;
    console.log("prd,prd",prd,isPrd,row)

    if (!summary[pid]) {
      summary[pid] = {
        productId: pid,
        productName: prd?.productName || row?.productName || "N/A",
        hsnCode:prd?.hsnCode ||  row?.hsnCode || "N/A" ,
        noOfDecimalMain: 
           prd?.noOfDecimalMain
          || row?.noOfDecimalMain || 0,
        noOfDecimalSub:  prd?.noOfDecimalSub || row?.noOfDecimalSub || "",
        ratePerUom:  prd?.ratePerUom || row?.ratePerUom || "",
        uomSymbolMain:  prd?.uomSymbolMain || row?.uomSymbolMain || "",
        uomSymbolSub:  prd?.uomSymbolSub || row?.uomSymbolSub || "",
        totalQty: 0,
        totalQtys: 0,
        cgstPrct: row.cgstPercentage ?? 0,
        totalCgst: 0,
        sgstPrct: row.sgstPercentage ?? 0,
        totalSgst: 0,
        igstPrct: row.igstPercentage ?? 0,
        totalIgst: 0,
        totalAmount: 0,
        avgRate: 0,
        items: [],
      };
    }

    const qty = parseFloat(row?.qty || row?.quantityMain) || 0;
    const qtys = parseFloat(row?.qtys || row?.quantitySub) || 0;
    const itemRate = parseFloat(row.itemRate) || 0;
    const itemAmount = parseFloat(row.itemAmount) || 0;
    const cgstAmt = parseFloat(row.cgstAmount) || 0;
    const sgstAmt = parseFloat(row.sgstAmount) || 0;
    const igstAmt = parseFloat(row.igstAmount) || 0;

    // Accumulate totals
    summary[pid].totalQty = fixedNoRound(
      Number(summary[pid].totalQty) + qty,
      isPrd ? prd?.noOfDecimalMain : row?.noOfDecimalMain
    );
    summary[pid].totalQtys = fixedNoRound(
      Number(summary[pid].totalQtys) + qtys,
      isPrd ? prd?.noOfDecimalSub : row?.noOfDecimalSub
    );
    summary[pid].totalCgst = fixedNoRound(
      Number(summary[pid].totalCgst) + cgstAmt,
      dec
    );
    summary[pid].totalSgst = fixedNoRound(
      Number(summary[pid].totalSgst) + sgstAmt,
      dec
    );
    summary[pid].totalIgst = fixedNoRound(
      Number(summary[pid].totalIgst) + igstAmt,
      dec
    );
    summary[pid].totalAmount = fixedNoRound(
      Number(summary[pid].totalAmount) +
        itemAmount +
        cgstAmt +
        sgstAmt +
        igstAmt,
      dec
    );

    // Weighted average rate
    const prevTotalQty = Number(summary[pid].totalQty) - qty;
    summary[pid].avgRate =
      summary[pid].totalQty > 0
        ? fixedNoRound(
            (Number(summary[pid].avgRate) * prevTotalQty + itemRate * qty) /
              summary[pid].totalQty,
            dec
          )
        : fixedNoRound(itemRate, dec);

    // Push row to items
    summary[pid].items.push({ ...row });
  });

  return Object.values(summary);
};

const QuantityModal = ({
  isOpen = false,
  onClose,
  party = {},
  product = {},
  items = [],
  isEdit = false,
  sso = "",
}) => {
  const [rows, setRows] = useState([createEmptyRow(1)]);
  const [errors, setErrors] = useState({});
  const enterCountRef = useRef({});
  const autoRefs = useRef([]);

  const { data: itemsData = [], isFetching } = useGetPOPrdItemsByPrdIdQuery(
    { accId: party?.accountId, prdId: product?.productId },
    {
      skip: !product?.productId || (!isEdit && !rows.some((r) => r.fetchItem)),
      refetchOnMountOrArgChange: true,
    }
  );

  const dec = party?.primaryCurrency === "Y" ? 3 : 4;
  const isIntra = !!(party?.stateOfOrigin && sso);

  useEffect(() => {
  if (!isOpen) {
    setRows([createEmptyRow(1)]); 
    setErrors({});
  }
}, [isOpen]);

  useEffect(() => {
    if (items?.length > 0) {
      let ud = [...items];
      if (isEdit) {
        ud = items.map((row) => {
          const computed = computeRowValues(
            row,
            isIntra,
            dec,
            product?.ratePerUom
          );
          console.log("row",row)
          return {
            ...row,
            ...computed,
            qty: row.quantityMain,
            qtys: row.quantitySub,
            selectedItem: row.selectedItem || {
              itemId: row.itemId,
              productId: row.productId,
              itemName: row.itemName,
              itemCode: row.itemCode,
              productRate: row.basicRate,
              discountPercentage: row.discountPercentage,
              cgstPercentage: row.cgstPercentage,
              sgstPercentage: row.sgstPercentage,
              productRemark: row.productRemark,
              entryId: row.agEntryId,
            },
          };
        });
      }
      setRows(ud);
    }
  }, [items]);

// useEffect(() => {
//   if (items?.length > 0) {
//     const updatedRows = items.map((row) => {
//       const selectedItem = row.selectedItem || {
//         itemId: row.itemId,
//         productId: row.productId,
//         itemName: row.itemName,
//         itemCode: row.itemCode,
//         productRate: row.basicRate,
//         discountPercentage: row.discountPercentage,
//         cgstPercentage: row.cgstPercentage,
//         sgstPercentage: row.sgstPercentage,
//         productRemark: row.productRemark,
//         entryId: row.agEntryId,
//       };

//       const computed = computeRowValues(
//         {
//           ...row,
//           qty: row.quantityMain,
//           qtys: row.quantitySub,
//         },
//         isIntra,
//         dec,
//         product?.ratePerUom
//       );

//       return {
//         ...row,
//         ...computed,
//         qty: row.quantityMain,
//         qtys: row.quantitySub,
//         selectedItem,
//       };
//     });

//     setRows(updatedRows);
//   }
// }, [items, isEdit,product]);


  const validateRow = (row, index) => {
    let err = {};

    // if (product?.ratePerUom === "P") {
    //   if (!row.qty || Number(row.qty) === 0) {
    //     err.qty = "Quantity is required";
    //   }
    // } else {
    //   if (!row.qtys || Number(row.qtys) === 0) {
    //     err.qtys = "Quantity(S) is required";
    //   }
    // }
    // Primary quantity is always required
    if (!row.qty || Number(row.qty) === 0) {
      err.qty = "Quantity is required";
    }

    // Secondary quantity required only if ratePerUom is not 'P'
    if (product?.ratePerUom !== "P") {
      if (!row.qtys || Number(row.qtys) === 0) {
        err.qtys = "Quantity(S) is required";
      }
    }

    return err;
  };

  // ====== Handle Row Updates ======
  const handleRowChange = (index, key, value) => {
    setRows((prev) => {
      const updatedRows = [...prev];
      let updated = { ...updatedRows[index], [key]: value };

      const err = validateRow(updated, index);

      setErrors((prev) => ({
        ...prev,
        [index]: err,
      }));

      // If an item is selected, auto-fill its rate, discount, taxes
      if (key === "selectedItem" && value) {
        updated = {
          ...updated,
          itemId: value.itemId,
          productId: value.productId,
          basicRate: value.productRate,
          discountPercentage: value.discountPercentage || 0,
          cgstPercentage: value.cgstPercentage || 0,
          sgstPercentage: value.sgstPercentage || 0,
          productRemark: value.productRemark || "",
          ratePerUom: product?.ratePerUom,
          agEntryId: value?.entryId,
        };
      }

      const computed = computeRowValues(
        updated,
        isIntra,
        dec,
        product?.ratePerUom
      );
      updatedRows[index] = { ...updated, ...computed };
      return updatedRows;
    });
  };

  // ====== Add / Remove Rows ======
  const addRow = (afterIndex = null) => {
    if (afterIndex !== null) {
      const err = validateRow(rows[afterIndex], afterIndex);

      if (Object.keys(err).length > 0) {
        setErrors((prev) => ({ ...prev, [afterIndex]: err }));
        return; // stop add row
      }
    }

    const lastFsNo = rows.length ? rows[rows.length - 1].fsNo : 0;
    const newRow = createEmptyRow(lastFsNo + 1);
    let newIndex;

    setRows((prev) => {
      const copy = [...prev];
      if (afterIndex === null) {
        copy.push(newRow);
        newIndex = copy.length - 1;
      } else {
        copy.splice(afterIndex + 1, 0, newRow);
        newIndex = afterIndex + 1;
      }
      return copy;
    });

    // ✅ focus next row’s autocomplete after small delay
    setTimeout(() => {
      autoRefs.current[newIndex]?.focus?.();
    }, 150);

    return newIndex;
  };

  const removeRow = (index) =>
    setRows((prev) => prev.filter((_, i) => i !== index));

  // ====== Columns ======
  const columns = useMemo(() => {
    const cols = [
      { label: "Action", key: "action", align: "center" },
      { label: "Item Name", key: "itemName", width: 350 },
      { label: "Item Code", key: "itemCode" },
      { label: "Quantity", key: "qty", width: 120, align: "right" },
      { label: "Quantity(S)", key: "qtys", width: 120, align: "right" },
      { label: "Rate", key: "basicRate", align: "right" },
      {
        label: "Dis(%)",
        key: "discountPercentage",
        align: "right",
      },
      { label: "Dis Amt", key: "discountAmount", align: "right" },
      {
        label: "Purchase Rate/UOM",
        key: "purchaseRate",
        align: "right",
      },
    ];
    if (isIntra) {
      cols.push(
        { label: "CGST(%)", key: "cgstPercentage",  align: "right" },
        { label: "CGST Amt", key: "cgstAmount",  align: "right" },
        { label: "SGST(%)", key: "sgstPercentage", align: "right" },
        { label: "SGST Amt", key: "sgstAmount", align: "right" }
      );
    } else {
      cols.push(
        { label: "IGST(%)", key: "igstPercentage",  align: "right" },
        { label: "IGST Amt", key: "igstAmount",  align: "right" }
      );
    }
    cols.push(
      {
        label: "Amount",
        key: "itemAmount",
       
        align: "right",
      },
      {
        label: "Total Amount",
        key: "totalAmount",
   
        align: "right",
      },
      
      {
        label: "Remark",
        key: "productRemark",
        width: 300,
      }
    );
    return cols;
  }, [isIntra]);

  // ====== Render Row ======
  const renderRow = (row, index) => {
    const item = row.selectedItem || {};
    const uom =
      product?.ratePerUom === "P"
        ? product?.uomSymbolMain
        : product?.uomSymbolSub;

    const handleEnter = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        enterCountRef.current[index] = (enterCountRef.current[index] || 0) + 1;
        setTimeout(() => (enterCountRef.current[index] = 0), 500);

        if (enterCountRef.current[index] === 2) {
          const newIndex = addRow(index);
          // ✅ Move focus to the new row’s autocomplete
          setTimeout(() => {
            autoRefs.current[newIndex]?.focus?.();
          }, 150);
        }
      }
    };

    const cells = {
      action: (
        <Box display="flex" justifyContent="center">
          <IconButton onClick={() => addRow(index)} sx={{ mr: 0.5 }}>
            <AddOutlined sx={{ color: "#4caf50" }} />
          </IconButton>
          <IconButton onClick={() => removeRow(index)}>
            <DeleteOutline sx={{ color: "#f44336" }} />
          </IconButton>
        </Box>
      ),
      itemName: (
        <AutoComplete
          ref={(el) => (autoRefs.current[index] = el)}
          returnObj
          placeholder="Select Item"
          value={item?.itemId ?? null}
          idKey="itemId"
          labelKey="itemName"
          isLoading={isFetching}
          data={
            itemsData?.filter(
              (itd) =>
                !rows.some(
                  (r, i) => r.selectedItem?.itemId === itd.itemId && i !== index
                )
            ) || []
          }
          // data={itemsData || []}
          onChange={(val) => handleRowChange(index, "selectedItem", val)}
          onFocus={() => handleRowChange(index, "fetchItem", true)}
        />
      ),
      itemCode: item.itemCode || "",
      qty: (
        <Input
          alignRight
          type="amt"
          noOfDec={product?.noOfDecimalMain}
          endAdornment={product?.uomSymbolMain && `/${product?.uomSymbolMain}`}
          value={row.qty}
          onChange={(e) => handleRowChange(index, "qty", e.target.value)}
          error={errors[index]?.qty}
          onKeyDown={handleEnter}
          FormHelperTextProps={{
            sx: {
              whiteSpace: "nowrap", // prevents wrapping
              overflow: "hidden",
              textOverflow: "ellipsis",
            },
          }}
        />
      ),
      qtys: (
        <Input
          alignRight
          type="amt"
          noOfDec={product?.noOfDecimalSub}
          endAdornment={product?.uomSymbolSub &&`/${product?.uomSymbolSub}`}
          value={row.qtys}
          onChange={(e) => handleRowChange(index, "qtys", e.target.value)}
          error={errors[index]?.qtys}
          onKeyDown={handleEnter}
          FormHelperTextProps={{
            sx: {
              whiteSpace: "nowrap", // prevents wrapping
              overflow: "hidden",
              textOverflow: "ellipsis",
            },
          }}
        />
      ),
      productRemark: (
        <Input
          multiline
          rows={3}
          label="Remark"
          value={row?.productRemark}
          onChange={(e) =>
            handleRowChange(index, "productRemark", e.target.value)
          }
          onKeyDown={handleEnter}
        />
      ),
      basicRate: fixedNoRound(row.basicRate, dec),
      discountPercentage: fixedNoRound(row.discountPercentage, 2),
      discountAmount: fixedNoRound(row.discountAmount, dec),
      purchaseRate: `${fixedNoRound(row.itemRate, dec)} / ${uom}`,
      cgstPercentage: fixedNoRound(row.cgstPercentage, 2),
      cgstAmount: fixedNoRound(row.cgstAmount, dec),
      sgstPercentage: fixedNoRound(row.sgstPercentage, 2),
      sgstAmount: fixedNoRound(row.sgstAmount, dec),
      igstPercentage: fixedNoRound(row.igstPercentage, 2),
      igstAmount: fixedNoRound(row.igstAmount, dec),
      itemAmount: fixedNoRound(row.itemAmount, dec),
      totalAmount: row.totalAmount,
    };

    return (
      <TableRow key={row.tempId}>
        {columns.map((col) => (
          <TableCell key={col.key} align={col.align || "left"}>
            {cells[col.key]}
          </TableCell>
        ))}
      </TableRow>
    );
  };

  return (
    <Dialog
      open={isOpen}
      maxWidth={false}
      slotProps={{
        paper: { sx: { width: "95vw", maxHeight: "90vh", borderRadius: 2 } },
      }}
    >
      <DialogTitle>
        <Title
          title={
            <>
              Add Items for Product – <strong>{product?.productName}</strong>
            </>
          }
        />
      </DialogTitle>

      <DialogContent>
        <TableContainer component={SimpleBarScroll} sx={{ maxHeight: "70vh" }}>
          <Box sx={{ overflowX: "auto" }}>
            <Table
              size="small"
              sx={{ tableLayout: "auto", width: "max-content" }}
            >
              <TableHead>
                <TableRow>
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      sx={{ width: col.width }}
                      align={col.align || "left"}
                    >
                      {col.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>{rows.map((r, i) => renderRow(r, i))}</TableBody>
            </Table>
          </Box>
        </TableContainer>
      </DialogContent>

      <Divider />
      <DialogActions>
        <Btn
          title="Finish"
          onClick={() => {
            let validationErrors = {};
            let hasError = false;

            rows.forEach((row, index) => {
              const err = validateRow(row, index);
              if (Object.keys(err).length > 0) {
                validationErrors[index] = err;
                hasError = true;
              }
            });

            if (hasError) {
              setErrors(validationErrors);
              return; // stop finish
            }
            const summaryData = summarizeRows(rows, dec, product);
            onClose(summaryData[0] || {});
          }}
          btnStyle={{ width: "fit-content" }}
        />
      </DialogActions>
    </Dialog>
  );
};

export default React.memo(QuantityModal);
