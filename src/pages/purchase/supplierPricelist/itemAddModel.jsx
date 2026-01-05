import React, {
  useState,
  memo,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { ulid } from "ulid";
import { useDispatch } from "react-redux";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import SvgIcon from "@mui/material/SvgIcon";
import Tooltip from "@mui/material/Tooltip";
import Stack from "@mui/material/Stack";
import useMediaQuery from "@mui/material/useMediaQuery";
import ArrowDownOutlined from "@ant-design/icons/ArrowDownOutlined";
import ArrowUpOutlined from "@ant-design/icons/ArrowUpOutlined";
import DeleteOutlined from "@ant-design/icons/DeleteOutlined";
import EditOutlined from "@ant-design/icons/EditOutlined";
import CheckOutlined from "@ant-design/icons/CheckOutlined";
import CloseOutlined from "@ant-design/icons/CloseOutlined";

import {
  AutoComplete,
  Btn,
  Dropdown,
  Input,
  SimpleBarScroll,
  Title,
} from "@/common";
import { useLazyGetLineItemsCboQuery } from "@/services/masterServices/productInfo";
import {
  calcNetRate,
  formatAmount,
  getObj,
  parseError,
  safeNumFormat,
} from "@/utilities/utils";
import { showToast } from "@/redux/slices/commonSlice";
import { itemSchema } from "@/utilities/validation";

const initialState = {
  itemId: null,
  itemCode: "",
  itemName: "",
  productRate: 0.0,
  ratePerUom: "",
  rateStatus: "",
  discountPercentage: 0.0,
  cgstPercentage: 0.0,
  sgstPercentage: 0.0,
  tolerancePercentage: 0.0,
  productMoq: 0.0,
  productStatus: "A",
  productRemark: "",
  netRate: 0.0,
  isSelectAll: false,
  erros: {},
};


const ItemRow = memo(
  ({
    row,
    idx,
    editIndex,
    onEdit,
    onCancel,
    onSave,
    onUpdate,
    onInsert,
    onDelete,
    lineItems = [],
    items = [],
    uomOp = [],
    prmCur = true,
    prd = {},
  }) => {
    const isEditing = editIndex === idx;

    // Utility to render editable vs read-only cell
    const renderCell = (editableField, content) =>
      isEditing ? editableField : <>{content}</>;

    return (
      <TableRow onDoubleClick={() => onEdit(idx)}>
        <TableCell align="center">
          <Stack direction="row" spacing={0.5}>
            {isEditing ? (
              <>
                <Tooltip title="Save">
                  <IconButton onClick={() => onSave(idx)} color="success">
                    <CheckOutlined />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Cancel">
                  <IconButton onClick={onCancel} color="error">
                    <CloseOutlined />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Tooltip title="Edit">
                <IconButton onClick={() => onEdit(idx)} color="primary">
                  <EditOutlined />
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title="Insert Above">
              <IconButton onClick={() => onInsert(idx, "above")} color="info">
                <ArrowUpOutlined />
              </IconButton>
            </Tooltip>
            <Tooltip title="Insert Below">
              <IconButton onClick={() => onInsert(idx, "below")} color="info">
                <ArrowDownOutlined />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete Item">
              <IconButton onClick={() => onDelete(idx)} color="error">
                <DeleteOutlined />
              </IconButton>
            </Tooltip>
          </Stack>
        </TableCell>

        {/* 🔹 All your columns preserved */}
        <TableCell>
          {renderCell(
            <AutoComplete
              returnObj
              placeholder="Item Name"
              value={row.itemId}
              idKey="itemId"
              labelKey="itemName"
              data={lineItems?.filter(
                (li) =>
                  !items?.some((it) => it.itemId === li.itemId) ||
                  li.itemId === row.itemId
              )}
              onChange={(e) => onUpdate(idx, "itemId", e)}
            />,
            row.itemName
          )}
        </TableCell>

        <TableCell>{row.itemCode}</TableCell>

        <TableCell align="right">
          {renderCell(
            <Input
              alignRight
              value={row.productRate}
              noOfDec={prmCur ? 3 : 4}
              onChange={(e) => onUpdate(idx, "productRate", e.target.value)}
            />,
            row?.productRate != null && !isNaN(row.productRate)
              ? Number(row.productRate).toFixed(prmCur ? 3 : 4)
              : 0.0
          )}
        </TableCell>

        <TableCell>
          {renderCell(
            <Dropdown
              label="UOM"
              data={uomOp}
              value={row.ratePerUom}
              onChange={(e) => onUpdate(idx, "ratePerUom", e)}
            />,
            uomOp.find((op) => op.value === row.ratePerUom)?.label ??
              row.ratePerUom
          )}
        </TableCell>

        <TableCell>
          {renderCell(
            <Dropdown
              label="Rate Status"
              value={row.rateStatus}
              data={[
                { value: "DC", label: "Decided" },
                { value: "ND", label: "Not Decided" },
              ]}
              onChange={(e) => onUpdate(idx, "rateStatus", e)}
            />,
            row.rateStatus === "DC" ? "Decided" : "Not Decided"
          )}
        </TableCell>

        <TableCell align="right">
          {renderCell(
            <Input
              type="amt"
              alignRight
              value={row.discountPercentage}
              onChange={(e) =>
                onUpdate(idx, "discountPercentage", e.target.value)
              }
            />,

            safeNumFormat(row.discountPercentage,2)
          )}
        </TableCell>

        <TableCell align="right">
          {renderCell(
            <Input
              type="amt"
              alignRight
              value={row.cgstPercentage}
              onChange={(e) => onUpdate(idx, "cgstPercentage", e.target.value)}
            />,
            safeNumFormat(row.cgstPercentage)
          )}
        </TableCell>

        <TableCell align="right">
          {renderCell(
            <Input
              type="amt"
              alignRight
              value={row.sgstPercentage}
              onChange={(e) => onUpdate(idx, "sgstPercentage", e.target.value)}
            />,
            safeNumFormat(row.sgstPercentage)
          )}
        </TableCell>

        <TableCell align="right">{calcNetRate(row, prmCur ? 3 : 4)}</TableCell>
        <TableCell align="right">
          {renderCell(
            <Input
              type="amt"
              alignRight
              value={row.tolerancePercentage}
              onChange={(e) =>
                onUpdate(idx, "tolerancePercentage", e.target.value)
              }
            />,
            safeNumFormat(row.tolerancePercentage)
          )}
        </TableCell>

        <TableCell align="right">
          {renderCell(
            <Input
              alignRight
              value={row.productMoq}
              onChange={(e) => onUpdate(idx, "productMoq", e.target.value)}
            />,
            safeNumFormat(
              row.productMoq,
              row.ratePerUom === "P" ? prd?.noDecMain : prd?.noDecSub
            )
          )}
        </TableCell>

        <TableCell>
          {renderCell(
            <Dropdown
              label="Status"
              value={row.productStatus}
              data={[
                { value: "A", label: "Active" },
                { value: "D", label: "Deactive" },
              ]}
              onChange={(e) => onUpdate(idx, "productStatus", e.target.value)}
            />,
            row.productStatus === "A" ? "Active" : "Deactive"
          )}
        </TableCell>

        <TableCell>
          {renderCell(
            <Input
              multiline
              rows={3}
              value={row.productRemark}
              onChange={(e) => onUpdate(idx, "productRemark", e.target.value)}
            />,
            row.productRemark
          )}
        </TableCell>
      </TableRow>
    );
  }
);

const ItemAddModel = ({
  isOpen = false,
  onClose = () => {},
  prod = {},
  value = [],
  prmCur = true,
}) => {
  const dispatch = useDispatch();
  const [getLineItemsCbo, { isFetching }] = useLazyGetLineItemsCboQuery();
  const [state, setState] = useState(initialState);
  const [items, setItems] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [lineItems, setLineItems] = useState([]);
  const itemNameRef = useRef(null);
  const enterCountRef = useRef(0);

  useEffect(() => {
    setItems(value ?? []);
    setState(initialState);
    setEditIndex(null);
    setLineItems([]);
  }, [value, prod?.productId]);

  const uomOp = useMemo(() => {
    const list = [{ value: "P", label: prod?.uomNameMain ?? "" }];
    if (prod?.uomNameSub) {
      list.push({ value: "S", label: prod?.uomNameSub });
    }
    return list;
  }, [prod]);

  const fetchItems = async (id) => {
    if (lineItems?.length === 0) {
      try {
        const result = await getLineItemsCbo({ productId: id }).unwrap();
        setLineItems(result);
      } catch (err) {
        console.error("Error fetching line items:", err);
      }
    }
  };

  const handleChange = (key = "", val) => {
    let updated = { ...state, [key]: val };
    if (updated.erros) {
      updated.erros = { ...updated.erros, [key]: "" };
    }
    if (key === "itemId") {
      updated = {
        ...updated,
        itemId: val?.itemId ?? null,
        itemCode: val?.itemCode ?? "",
        itemName: val?.itemName ?? "",
      };
    } else if (
      [
        "productRate",
        "discountPercentage",
        "cgstPercentage",
        "sgstPercentage",
      ].includes(key)
    ) {
      updated.netRate = calcNetRate(state);
    }
    setState(updated);
  };

  const addItem = useCallback(async () => {
    try {
      await itemSchema.validate(state, { abortEarly: false });
      const { erros, isSelectAll, ...rest } = state;
      setItems((prev) => [
        ...prev,
        { ...rest, productId: prod?.productId ?? null, tempId: ulid() },
      ]);
      setState({
        ...state,
        itemId: null,
        itemCode: "",
        itemName: "",
        productRemark: "",
      });
      setTimeout(() => {
        itemNameRef.current?.focus();
      }, 100);
    } catch (err) {
      const errObj = parseError(err);
      setState({
        ...state,
        erros: errObj,
      });
      console.log("er", errObj);
      if (getObj(errObj)?.count === 0) {
        dispatch(
          showToast({
            message:
              err?.data?.message ?? err?.message ?? "Something Went Wrong",
            alert: { variant: "filled", color: "error" },
          })
        );
      }
    }
  }, [state, prod?.productId]);

  const updateRow = useCallback((index, key, value) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [key]: value };
      updated[index].netRate = calcNetRate(updated[index]);
      return updated;
    });
  }, []);

  const insertRow = useCallback(
    (index, position = "below") => {
      const newRow = { ...initialState, productId: prod?.productId ?? null };
      setItems((prev) => {
        const newItems = [...prev];
        const insertAt = position === "above" ? index : index + 1;
        newItems.splice(insertAt, 0, newRow);
        return newItems;
      });
    },
    [prod]
  );

  const deleteRow = useCallback(
    (index) => setItems((prev) => prev.filter((_, i) => i !== index)),
    []
  );

  const handleEdit = useCallback((index) => setEditIndex(index), []);
  const handleCancel = useCallback(() => setEditIndex(null), []);
  const handleSave = useCallback(() => setEditIndex(null), []);
  const handleClose = useCallback(() => {
    onClose?.(items);
    setState(initialState);
  }, [items]);

  return (
    <Dialog
      open={isOpen}
      maxWidth={false}
      slotProps={{
        paper: {
          sx: { width: "95vw", maxHeight: "90vh", borderRadius: 2 },
        },
      }}
    >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
        <Title title={`Add Items for product ${prod?.productName ?? ""}`} />
        {/* <FormControlLabel
          label="Select All Items"
          control={
            <Checkbox
              checked={state.isSelectAll}
              onChange={(e) => handleChange("isSelectAll", e.target.checked)}
            />
          }
        /> */}
      </DialogTitle>

      <DialogContent>
        <TableContainer component={SimpleBarScroll} sx={{ maxHeight: "70vh" }}>
          <Table size="small" sx={{ minWidth: 2200 }}>
            <TableHead>
              <TableRow sx={{ "& > *": { whiteSpace: "nowrap" } }}>
                <TableCell align="center">Action</TableCell>
                <TableCell>Item Name</TableCell>
                <TableCell>Item Code</TableCell>
                <TableCell align="right">Rate</TableCell>
                <TableCell>UOM</TableCell>
                <TableCell>Rate Status</TableCell>
                <TableCell align="right">Discount(%)</TableCell>
                <TableCell align="right">CGST(%)</TableCell>
                <TableCell align="right">SGST(%)</TableCell>
                <TableCell align="right">Net Rate</TableCell>
                <TableCell align="right">Tolerance(%)</TableCell>
                <TableCell align="right">MOQ</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Terms</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {/* Add Item Row */}

              {/* Render Editable Rows */}
              {items.map((row, idx) => (
                <ItemRow
                  key={idx}
                  idx={idx}
                  row={row}
                  editIndex={editIndex}
                  onEdit={handleEdit}
                  onCancel={handleCancel}
                  onSave={handleSave}
                  onUpdate={updateRow}
                  onInsert={insertRow}
                  onDelete={deleteRow}
                  uomOp={uomOp}
                  lineItems={lineItems}
                  items={items}
                  prmCur={prmCur}
                  prd={prod}
                />
              ))}

              <TableRow sx={{ "& > *": { pb: 3 } }}>
                <TableCell align="center">
                  <IconButton onClick={addItem}>
                    <SvgIcon
                      sx={{ fontSize: 34, fill: "#5c5cf9", cursor: "pointer" }}
                      viewBox="0 0 24 24"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M2 12C2 6.477 6.477 2 12 2s10 4.477 
                        10 10-4.477 10-10 10S2 17.523 2 12Zm11-4.243a1 1 
                        0 1 0-2 0V11H7.757a1 1 0 1 0 0 2H11v3.243a1 1 
                        0 1 0 2 0V13h3.243a1 1 0 1 0 0-2H13V7.757Z"
                      />
                    </SvgIcon>
                  </IconButton>
                </TableCell>

                <TableCell sx={{ width: 400 }}>
                  <AutoComplete
                    returnObj
                    ref={itemNameRef}
                    placeholder="Item Name"
                    value={state.itemId ?? null}
                    idKey="itemId"
                    labelKey="itemName"
                    isLoading={isFetching}
                    data={lineItems?.filter(
                      (li) => !items?.some((it) => it.itemId === li.itemId)
                    )}
                    onChange={(e) => handleChange("itemId", e)}
                    onFocus={() => fetchItems(prod?.productId)}
                    error={state?.erros?.itemId ?? ""}
                  />
                </TableCell>
                <TableCell sx={{ width: 200 }}>{state.itemCode}</TableCell>
                <TableCell align="right" sx={{ width: 200 }}>
                  <Input
                    alignRight
                    type="amt"
                    placeholder="Rate"
                    value={state.productRate}
                    noOfDec={prmCur ? 3 : 4}
                    onChange={(e) =>
                      handleChange("productRate", e.target.value)
                    }
                    FormHelperTextProps={{
                      sx: {
                        whiteSpace: "nowrap", // prevents wrapping
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      },
                    }}
                    error={state?.erros?.productRate ?? ""}
                  />
                </TableCell>
                <TableCell sx={{ width: 200 }}>
                  <Dropdown
                    label="UOM"
                    data={uomOp}
                    value={state.ratePerUom}
                    onChange={(e) => handleChange("ratePerUom", e)}
                    error={state?.erros?.ratePerUom ?? ""}
                  />
                </TableCell>
                <TableCell sx={{ width: 200 }}>
                  <Dropdown
                    label="Rate Status"
                    data={[
                      { value: "DC", label: "Decided" },
                      { value: "ND", label: "Not Decided" },
                    ]}
                    value={state.rateStatus}
                    onChange={(e) => handleChange("rateStatus", e)}
                    error={state?.erros?.rateStatus ?? ""}
                  />
                </TableCell>
                <TableCell align="right" sx={{ width: 200 }}>
                  <Input
                    alignRight
                    type="amt"
                    placeholder="Discount(%)"
                    value={state.discountPercentage}
                    onChange={(e) =>
                      handleChange("discountPercentage", e.target.value)
                    }
                  />
                </TableCell>
                <TableCell align="right" sx={{ width: 200 }}>
                  <Input
                    alignRight
                    type="amt"
                    placeholder="CGST(%)"
                    value={state.cgstPercentage}
                    disabled={!prmCur}
                    onChange={(e) =>
                      handleChange("cgstPercentage", e.target.value)
                    }
                  />
                </TableCell>
                <TableCell align="right" sx={{ width: 200 }}>
                  <Input
                    alignRight
                    type="amt"
                    placeholder="SGST(%)"
                    value={state.sgstPercentage}
                    disabled={!prmCur}
                    onChange={(e) =>
                      handleChange("sgstPercentage", e.target.value)
                    }
                  />
                </TableCell>
                <TableCell align="right">
                  {state?.netRate != null && !isNaN(state.netRate)
                    ? Number(state.netRate).toFixed(prmCur ? 3 : 4)
                    : ""}
                </TableCell>
                <TableCell align="right" sx={{ width: 200 }}>
                  <Input
                    alignRight
                    type="amt"
                    placeholder="Tolerance(%)"
                    value={state.tolerancePercentage}
                    onChange={(e) =>
                      handleChange("tolerancePercentage", e.target.value)
                    }
                  />
                </TableCell>
                <TableCell align="right" sx={{ width: 200 }}>
                  <Input
                    alignRight
                    type="amt"
                    placeholder="MOQ"
                    value={state.productMoq}
                    noOfDec={
                      state.ratePerUom === "P"
                        ? prod?.noDecMain
                        : prod?.noDecSub
                    }
                    onChange={(e) => handleChange("productMoq", e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <Dropdown
                    label="Status"
                    data={[
                      { value: "A", label: "Active" },
                      { value: "D", label: "Deactive" },
                    ]}
                    value={state.productStatus}
                    onChange={(e) => handleChange("productStatus", e)}
                    sx={{ width: 150 }}
                    error={state?.erros?.productStatus ?? ""}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    multiline
                    rows={3}
                    placeholder="Terms"
                    value={state.productRemark}
                    onChange={(e) =>
                      handleChange("productRemark", e.target.value)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        enterCountRef.current += 1;
                        setTimeout(() => (enterCountRef.current = 0), 500);
                        if (enterCountRef.current === 2) {
                          addItem();
                          enterCountRef.current = 0;
                        }
                      }
                    }}
                    sx={{ width: 200 }}
                  />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      <Divider />
      <DialogActions>
        <Btn
          title="Finish"
          onClick={handleClose}
          btnStyle={{ width: "fit-content" }}
        />
      </DialogActions>
    </Dialog>
  );
};

export default ItemAddModel;
