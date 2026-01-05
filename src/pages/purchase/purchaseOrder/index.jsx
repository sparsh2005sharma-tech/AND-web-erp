import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  useGetPurchaseOrderQuery,
  useDeletePurchaseOrderMutation,
} from "@/services/purchaseServices";
import {
  setLoader,
  showToast,
  updatefilterCount,
  setIsInitailLoad,
} from "@/redux/slices/commonSlice";
import { ConfirmDialog, ReactTable } from "@/common";
import pathNames from "@/utilities/pathNames";
import {
  commonParams,
  getObj,
  EditAction,
  handleExport,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";
import POFilters from "./filters";

export const orderType = {
  PO: "Purchase Order",
  SO: "Sample Order",
  JO: "Job Order",
  GO: "General Order",
};

export const orderStatus = {
  O: "Open",
  C: "Complete",
  X: "Cancelled",
  H: "Hold",
};

const PurchaseOrder = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isInitialLoad } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({ withItem: "N" });
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } =
    useGetPurchaseOrderQuery(filters,{skip:isInitialLoad});
  const [toBeDel, setToBeDel] = useState({});
  const [deletePO] = useDeletePurchaseOrderMutation();

  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        ...commonParams,
        meta: {
          className: "cell-center",
        },
      },
      {
        header: "Mdoc No",
        accessorKey: "mdocNo",
        enablePinning: false,
        isVisible:false
      },
      {
        accessorKey: "documentNo",
        header: "Doc No",
        ...commonParams,
      },
      {
        accessorKey: "documentDate",
        header: "Doc Date",
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "orderType",
        header: "Order Type",
        cell: ({ getValue }) => {
          const v = getValue() || "";
          return orderType[v] || v;
        },
        ...commonParams,
      },
      {
        accessorKey: "orderStatus",
        header: "Status",
        cell: ({ getValue }) => {
          const v = getValue() || "";
          return orderStatus[v.trim()] || v;
        },
        ...commonParams,
      },
      {
        accessorKey: "orderStatusDate",
        header: "Status Date",
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "deliveryDate",
        header: "Del. Date",
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "deliveryStoreName",
        header: "Del. Store",
        ...commonParams,
      },
      {
        accessorKey: "accountName",
        header: "Party",
        type: "rem",
        ...commonParams,
      },
      {
        accessorKey: "productName",
        header: "Product Name",
        type: "rem",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "itemName",
        header: "Item Name",
        type: "rem",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "itemCode",
        header: "Item Code",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "quantityMain",
        header: "Qty",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "uomSymbolMain",
        header: "Uom",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "quantitySub",
        header: "Qty(S)",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "uomSymbolSub",
        header: "Uom(S)",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "ratePerUom",
        header: "Rate/Uom",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "currencyName",
        header: "Currency",
        disable: filters?.withItem === "N",
        cell: ({ row: { original: r } }) => {
          const n = r.currencyName;
          const s = r.currencySymbol;
          return `${n}${s ? ` (${s})` : ""}`;
        },
        ...commonParams,
      },
      {
        accessorKey: "basicRate",
        header: "Basic Rate",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "itemRate",
        header: "Item Rate",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "itemAmount",
        header: "Item Amt",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "discountPercentage",
        header: "Discount (%)",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "cgstPercentage",
        header: "Cgst (%)",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "cgstAmount",
        header: "Cgst Amt",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "sgstPercentage",
        header: "Sgst (%)",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "sgstAmount",
        header: "Sgst Amt",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "productRemark",
        header: "Product Remark",
        type: "rem",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "documentRemark",
        header: "Doc Remark",
        isRepeat: false,
        type: "rem",
        ...commonParams,
      },
      {
        accessorKey: "orderBy",
        header: "Order By",
        ...commonParams,
      },
      {
        accessorKey: "approvedBy",
        header: "Aprv By",
        ...commonParams,
      },
      {
        accessorKey: "approvedDate",
        header: "Aprv Date",
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "createBy",
        header: "Created By",
        ...commonParams,
      },
      {
        accessorKey: "createDate",
        header: "Created Date",
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "modifyBy",
        header: "Modified By",
        ...commonParams,
      },
      {
        accessorKey: "modifyDate",
        header: "Modified Date",
        type: "date",
        ...commonParams,
      },
    ],
    [filters?.withItem]
  );

  useEffect(() => {
    dispatch(setIsInitailLoad(true));
  }, [window.onblur]);

  useEffect(() => {
    dispatch(updatefilterCount(getObj(filters).count));
  }, [filters]);

  useEffect(() => {
    if (isFetching) {
      dispatch(setLoader(true));
    } else if (isError) {
      dispatch(setLoader(false));
      dispatch(
        showToast({
          message: error?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } else {
      dispatch(setLoader(false));
    }
  }, [isFetching, isError, data]);

  const handleOnCreate = () => {
    navigate(pathNames.CreateOrEditPurchaseOrder);
    sessionStorage.setItem(
      localStorageKeys.edit_mode,
      JSON.stringify({ mode: "create" })
    );
  };

  const handleOnEdit = (row) => {
    sessionStorage.setItem(
      localStorageKeys.edit_mode,
      JSON.stringify({
        mode: "edit",
        data: row.original,
        path: pathNames.CreateOrEditPurchaseOrder,
      })
    );
    navigate(pathNames.CreateOrEditPurchaseOrder);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deletePO(toBeDel?.mdocNo).unwrap();
      dispatch(
        showToast({
          message: `Purchase Order deleted succssfully !!`,
        })
      );
    } catch (error) {
      dispatch(
        showToast({
          message:
            error?.message ?? error?.data?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } finally {
      dispatch(setLoader(false));
      setOpenDeleteModal(false);
    }
  };

  function handleFilters(fl) {
    setFilters(fl);
    if (isInitialLoad) {
      dispatch(setIsInitailLoad(false));
    } else {
      setOpenFilterModal(false);
    }
  }
  

  return (
    <>
      {!isInitialLoad && (
        <ReactTable
          tableData={data && data?.length > 0 ? data : []}
          columns={columns}
          isCreateVisible={true}
          onCreate={handleOnCreate}
          onEdit={(row) => handleOnEdit(row)}
          onDelete={(row) => handleOnDelete(row)}
          onExport={() =>
            handleExport("Purchase Order", columns, data, filters, "mdocNo")
          }
          onFilterClick={() => setOpenFilterModal(true)}
          columnsToCompare={["mdocNo"]}
        />
      )}

      <POFilters
        isModal={!isInitialLoad}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onApply={(f) => handleFilters(f)}
      />
      <ConfirmDialog
        title={"purchase order"}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default PurchaseOrder;
