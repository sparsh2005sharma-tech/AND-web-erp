import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  setLoader,
  showToast,
  updatefilterCount,
  setIsInitailLoad,
} from "@/redux/slices/commonSlice";
import {
  useGetSupPriceListQuery,
  useDeleteSupPriceListMutation,
} from "@/services/purchaseServices";
import { ConfirmDialog, ReactTable } from "@/common";
import pathNames from "@/utilities/pathNames";
import {
  commonParams,
  getObj,
  EditAction,
  handleExport,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";
import SupPrListFilters from "./filters";

const SupPrList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isInitialLoad } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({ withItem: "N" });
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetSupPriceListQuery(filters);
  const [toBeDel, setToBeDel] = useState({});
  const [deletePriceList] = useDeleteSupPriceListMutation();

  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        isRepeat: false,
        ...commonParams,
        meta: {
          className: "cell-center",
        },
      },
      {
        header: "Supplier",
        accessorKey: "accountName",
        enablePinning: false,
        isRepeat: false,
      },
      {
        accessorKey: "currencyName",
        header: "Currency",
        isRepeat: false,
        ...commonParams,
      },
      {
        accessorKey: "productName",
        header: "Product",
        isRepeat: false,
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "itemName",
        header: "Item Name",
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
        accessorKey: "ratePerUom",
        header: "Rate/Uom",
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
        accessorKey: "sgstPercentage",
        header: "Sgst (%)",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "tolerancePercentage",
        header: "Total (%)",
        disable: filters?.withItem === "N",
        ...commonParams,
      },
      {
        accessorKey: "productMoq",
        header: "Moq",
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
        accessorKey: "dactiveDate",
        header: "Deactivate Date",
        ...commonParams,
        type: "date",
      },
      {
        accessorKey: "createBy",
        header: "Created By",
        ...commonParams,
      },
      {
        accessorKey: "createDate",
        header: "Created Date",
        ...commonParams,
        type: "date",
      },
      {
        accessorKey: "modifyBy",
        header: "Modified By",
        ...commonParams,
      },
      {
        accessorKey: "modifyDate",
        header: "Modified Date",
        ...commonParams,
        type: "date",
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
    navigate(pathNames.CreateOrEditSupPrList);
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
        path: pathNames.CreateOrEditSupPrList,
      })
    );
    navigate(pathNames.CreateOrEditSupPrList);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deletePriceList(toBeDel?.mdocNo).unwrap();
      dispatch(
        showToast({
          message: `Price List deleted for supplier ${toBeDel?.accountName} succssfully !!`,
        })
      );
    } catch (error) {
      dispatch(
        showToast({
          message: error?.message ?? error?.data?.message ?? "Something Went Wrong",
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
            handleExport(
              "Supplier Price List",
              columns,
              data,
              filters,
              "mdocNo"
            )
          }
          onFilterClick={() => setOpenFilterModal(true)}
          columnsToCompare={["mdocNo"]}
        />
      )}
      <SupPrListFilters
        isModal={!isInitialLoad}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onApply={(f) => handleFilters(f)}
      />
      <ConfirmDialog
        title={"price list"}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default SupPrList;
