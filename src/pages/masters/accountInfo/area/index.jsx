import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ReactTable, ConfirmDialog, ApiFilters } from "@/common";
import {
  useGetAreaQuery,
  useGetAreaCboQuery,
  useDeleteAreaMutation,
} from "@/services/masterServices/areaServices";
import { useGetStateCboQuery } from "@/services/masterServices/stateServices";
import { localStorageKeys } from "@/utilities/constant";
import pathNames from "@/utilities/pathNames";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import {
  EditAction,
  commonParams,
  formatDate,
  formatFullDateTime,
  getMaxLenForAllCol,
  handleExport,
} from "@/utilities/utils";

const AreaMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { visibleCols } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [toBeDel, setToBeDel] = useState({});
  const [deleteArea] = useDeleteAreaMutation();
  const { data, isLoading, isError, error } = useGetAreaQuery(filters);
  const { data: areaData } = useGetAreaCboQuery(
    { DeactiveType: "AL" },
    {
      skip: !openFilterModal,
    }
  );
  const { data: stateData } = useGetStateCboQuery(
    { DeactiveType: "NO" },
    {
      skip: !openFilterModal,
    }
  );

  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        ...commonParams,
        isRepeat: false,
        meta: {
          className: "cell-center",
        },
      },
      {
        accessorKey: "areaName",
        header: "Area",
        enablePinning: false,
        isRepeat: false,
      },
      {
        accessorKey: "areaAlia",
        header: "Alias",
        isRepeat: false,
        ...commonParams,
      },
      {
        accessorKey: "stateName",
        header: "State",
        isRepeat: false,
        ...commonParams,
      },
      {
        accessorKey: "dactiveDate",
        header: "Deactivate Date",
        ...commonParams,
        isRepeat: false,
        type: "date",
      },
      {
        accessorKey: "createBy",
        header: "Created By",
        ...commonParams,
        isRepeat: false,
      },
      {
        accessorKey: "createDate",
        header: "Created Date",
        ...commonParams,
        isRepeat: false,
        type: "date",
      },
      {
        accessorKey: "modifyBy",
        header: "Modified By",
        ...commonParams,
        isRepeat: false,
      },
      {
        accessorKey: "modifyDate",
        header: "Modified Date",
        ...commonParams,
        isRepeat: false,
        type: "date",
      },
    ],
    []
  );

  const GroupFilterOptions = [
    {
      key: "AreaId",
      label: "Area",
      idKey: "areaId",
      labelKey: "areaName",
      type: "cbo",
      data: areaData,
    },
    {
      key: "StateId",
      label: "State",
      idKey: "id",
      type: "cbo",
      data: stateData,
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

  // ==============For Filter Count=================
  useEffect(() => {
    const filterCount = Object.keys(filters).filter(
      (key) =>
        filters[key] !== null &&
        filters[key] !== undefined &&
        filters[key] !== ""
    ).length;
    dispatch(updatefilterCount(filterCount));
  }, [filters]);

  // ==============For Initial Data Setup=================
  useEffect(() => {
    if (isLoading) {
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
  }, [isLoading, isError, data]);

  const handleOnCreate = () => {
    navigate(pathNames.CreateOrEditArea);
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
        path: pathNames.CreateOrEditArea,
      })
    );
    navigate(pathNames.CreateOrEditArea);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteArea(toBeDel?.areaId).unwrap();
      dispatch(
        showToast({
          message: `Area ${toBeDel?.areaName} deleted succssfully !!`,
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
          handleExport("Area Master", columns, data, filters, "areaId")
        }
        onFilterClick={() => setOpenFilterModal(true)}
        columnsToCompare={["areaId"]}
      />
      <ApiFilters
        options={GroupFilterOptions}
        isModel={true}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onFilter={(filt) => setFilters(filt)}
      />
      <ConfirmDialog
        title={toBeDel?.stateName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default AreaMaster;
