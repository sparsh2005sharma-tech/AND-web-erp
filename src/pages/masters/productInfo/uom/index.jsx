import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConfirmDialog, ReactTable } from "@/common";
import { localStorageKeys } from "@/utilities/constant";
import pathNames from "@/utilities/pathNames";
import {
  commonParams,
  EditAction,
  handleExport,
} from "@/utilities/utils";
import ApiFilters from "@/common/apiFilters";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import { useDispatch } from "react-redux";
import {
  useDeleteUOMMutation,
  useGetUOMCboQuery,
  useGetUOMQuery,
} from "@/services/masterServices/productInfo";

const UOMMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetUOMQuery(filters);
  const { data: uomData } = useGetUOMCboQuery({DeactiveType:"AL"}, {
    skip: !openFilterModal,
  });

  const [toBeDel, setToBeDel] = useState({});
  const [deleteUOM] = useDeleteUOMMutation();

  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        enablePinning: false,
        meta: {
          className: "cell-center",
        },
      },
      {
        header: "Name of UOM",
        accessorKey: "uomName",
        ...commonParams,
      },
      {
        header: "Symbol",
        accessorKey: "uomSymbol",
        ...commonParams,
      },
      {
        header: "Symbol (GST)",
        accessorKey: "gstUomSymbol",
        ...commonParams,
      },
      {
        header: "Dec. Places",
        accessorKey: "noOfDecimal",
                meta: {
          className: "cell-right",
        },
        ...commonParams,
      },
      {
        header: "Deactivate Date",
        accessorKey: "dactiveDate",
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
      key: "uomId",
      label: "UOM",
      idKey: "id",
      type: "cbo",
      data: uomData,
    },
    {
      fromKey: "FDactiveDate",
      toKey: "TDactiveDate",
      label: "Deact. Date",
      type: "date",
    },
    {
      key: "CreateBy",
      label: "Created By",
    },
    {
      fromKey: "FCreateDate",
      toKey: "TCreateDate",
      label: "Create Date",
      type: "date",
    },
    {
      key: "ModifyBy",
      label: "Modified By",
    },
    {
      fromKey: "FModifyDate",
      toKey: "TModifyDate",
      label: "Modify Date",
      type: "date",
    },
  ];

  useEffect(() => {
    const filterCount = Object.keys(filters).filter(
      (key) =>
        filters[key] !== null &&
        filters[key] !== undefined &&
        filters[key] !== ""
    ).length;
    dispatch(updatefilterCount(filterCount));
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
    navigate(pathNames.CreateOrEditUOM);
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
        data: row?.original ?? {},
        path: pathNames.CreateOrEditUOM,
      })
    );
    navigate(pathNames.CreateOrEditUOM);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteUOM(toBeDel?.uomId);
      dispatch(
        showToast({
          message: `State ${toBeDel?.uomName} deleted succssfully !!`,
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
        onExport={()=>handleExport("UOM Master",columns,data,filters,"uomId")}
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
        title={toBeDel?.uomName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default UOMMaster;
