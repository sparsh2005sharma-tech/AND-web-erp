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
  useGetCustomerPriceListQuery,
  useDeleteCustomerPriceListMutation,
} from "@/services/salesServices";
import { ConfirmDialog, ReactTable } from "@/common";
import pathNames from "@/utilities/pathNames";
import {
  commonParams,
  getObj,
  EditAction,
  handleExport,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";
import CustomerPriceListFilters from "./filters";

const CustomerPriceList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isInitialLoad } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetCustomerPriceListQuery(filters);
  const [toBeDel, setToBeDel] = useState({});
  const [deleteCustomerPriceList] = useDeleteCustomerPriceListMutation();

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
        header: "Customer",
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
        ...commonParams,
      },
      {
        accessorKey: "brandName",
        header: "Brand",
        ...commonParams,
      },
      {
        accessorKey: "exRate",
        header: "Ex Rate",
        ...commonParams,
      },
      {
        accessorKey: "fob",
        header: "FOB",
        ...commonParams,
      },
      {
        accessorKey: "crSea",
        header: "Cr (Sea)",
        ...commonParams,
      },
      {
        accessorKey: "crAir",
        header: "Cr (Air)",
        ...commonParams,
      },
      {
        accessorKey: "buyCd",
        header: "Buy Cd",
        ...commonParams,
      },
      {
        accessorKey: "uldHt",
        header: "Uld Ht",
        ...commonParams,
      },
      {
        accessorKey: "instruction",
        header: "Instruction",
        type: "rem",
        ...commonParams,
      },
      {
        accessorKey: "remark",
        header: "Remark (Foreign Language)",
        type: "rem",
        ...commonParams,
      },
      {
        accessorKey: "partyDescription",
        header: "Party Description",
        type: "rem",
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
    []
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
    navigate(pathNames.CreateOrEditCustomerPriceList);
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
        path: pathNames.CreateOrEditCustomerPriceList,
      })
    );
    navigate(pathNames.CreateOrEditCustomerPriceList);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteCustomerPriceList(toBeDel?.mdocNo).unwrap();
      dispatch(
        showToast({
          message: `Price List deleted for customer ${toBeDel?.accountName} successfully!!`,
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
              "Customer Price List",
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
      <CustomerPriceListFilters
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

export default CustomerPriceList;
