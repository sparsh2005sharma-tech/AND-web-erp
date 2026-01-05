import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import {
  useGetCurrencyQuery,
  useDeleteCurrencyMutation,
  useGetCurrencyCboQuery,
} from "@/services/masterServices/productInfo";
import { ApiFilters, ConfirmDialog, ReactTable } from "@/common";
import pathNames from "@/utilities/pathNames";
import {
  commonParams,
  getObj,
  EditAction,
  handleExport,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";

const CurrencyMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetCurrencyQuery(filters);
  const {data:cbo} = useGetCurrencyCboQuery({ DeactiveType: "AL" });
  const [toBeDel, setToBeDel] = useState({});
  const [deleteCur] = useDeleteCurrencyMutation();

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
        header: "Name",
        accessorKey: "currencyName",
        enablePinning: false,
      },
      {
        accessorKey: "currencySubName",
        header: "Sub Name",
        ...commonParams,
      },
      {
        accessorKey: "currencySymbol",
        header: "Symbol",
        ...commonParams,
      },
      {
        accessorKey: "runningRate",
        header: "Running Rate",
        cell: ({ row: { original: r = {} } }) => r.runningRate.toFixed(4),
        meta: {
          className: "cell-right",
        },
        ...commonParams,
      },
      {
        accessorKey: "costingRate",
        header: "Costing Rate",
        cell: ({ row: { original: r = {} } }) => r.runningRate.toFixed(4),
        meta: {
          className: "cell-right",
        },
        ...commonParams,
      },
      {
        accessorKey: "bankDetail",
        header: "Bank Detail",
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

  const GroupFilterOptions = [
    {
      key: "currencyId",
      label: "Currency",
      idKey:"currencyId",
      labelKey:"currencyName",
      type: "cbo",
      data: cbo,
    },
    {
      key: "createBy",
      label: "Created By",
    },
    {
      fromKey: "fCreateDate",
      toKey: "tCreateDate",
      label: "Create Date",
      type: "date",
    },
    {
      key: "modifyBy",
      label: "Modified By",
    },
    {
      fromKey: "fModifyDate",
      toKey: "tModifyDate",
      label: "Modify Date",
      type: "date",
    },
    {
      fromKey: "fDactiveDate",
      toKey: "tDactiveDate",
      label: "Deact. Date",
      type: "date",
    },
  ];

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
    navigate(pathNames.CreateOrEditCurrency);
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
        path: pathNames.CreateOrEditCurrency,
      })
    );
    navigate(pathNames.CreateOrEditCurrency);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteCur(toBeDel?.currencyId).unwrap();
      dispatch(
        showToast({
          message: `Currency ${toBeDel?.currencyName} deleted succssfully !!`,
        })
      );
    } catch (error) {
      dispatch(
        showToast({
          message: error?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } finally {
      dispatch(setLoader(false));
      setOpenDeleteModal(false);
    }
  };
  return (
    <>
      <ReactTable
        tableData={data && data?.length > 0 ? data : []}
        columns={columns}
        isCreateVisible={true}
        onCreate={handleOnCreate}
        onEdit={(row) => handleOnEdit(row)}
        onDelete={(row) => handleOnDelete(row)}
        onExport={() =>
          handleExport("Currency Master", columns, data, filters, "currencyId")
        }
        onFilterClick={() => setOpenFilterModal(true)}
      />
      <ApiFilters
        options={GroupFilterOptions}
        isModel={true}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onFilter={(filt) => setFilters(filt)}
      />
      <ConfirmDialog
        title={toBeDel?.currencyName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default CurrencyMaster;
