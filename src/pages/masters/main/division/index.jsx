import React, { useEffect,useState,useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ConfirmDialog, ReactTable } from "@/common";
import {
  useGetDivisionQuery,
  useGetDivisionCboQuery,
  useDeleteDivisionMutation,
} from "@/services/masterServices/divisionServices";
import { useGetCompanyCboQuery } from "@/services/masterServices/companyServices";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import { commonParams,EditAction, handleExport } from "@/utilities/utils";
import pathNames from "@/utilities/pathNames";
import ApiFilters from "@/common/apiFilters";
import { localStorageKeys } from "@/utilities/constant";

const DivisionMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { visibleCols } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [toBeDel, setToBeDel] = useState({});
  const [deleteDivision] = useDeleteDivisionMutation();
  const { data, isLoading, isError, error } = useGetDivisionQuery(filters);
  const { data: divData } = useGetDivisionCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: compData } = useGetCompanyCboQuery(undefined, {
    skip: !openFilterModal,
  });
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
        accessorKey: "companyName",
        header: "Company",
        ...commonParams,
      },
      {
        accessorKey: "divisionName",
        header: "Division",
        ...commonParams,
      },
      {
        accessorKey: "divisionAddress",
        header: "Address",
        ...commonParams,
      },
      {
        accessorKey: "emailId",
        header: "Email",
        ...commonParams,
      },
      {
        accessorKey: "phoneNo",
        header: "Phone",
        ...commonParams,
      },
      {
        accessorKey: "gstinNo",
        header: "Gstin",
        ...commonParams,
      },
    ],
    []
  );

  const GroupFilterOptions = [
    {
      key: "DivisionId",
      label: "Division",
      idKey: "id",
      type: "cbo",
      data: divData,
    },
    {
      key: "CompanyId",
      label: "Company",
      idKey: "id",
      type: "cbo",
      data: compData,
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
          message:
            error?.message ?? error?.data?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } else {
      dispatch(setLoader(false));
    }
  }, [isLoading, isError]);

  const handleOnCreate = () => {
    navigate(pathNames.CreateOrEditDivisionMaster);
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
        path: pathNames.CreateOrEditDivisionMaster,
      })
    );
    navigate(pathNames.CreateOrEditDivisionMaster);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteDivision(toBeDel?.divisionId);
      dispatch(
        showToast({
          message: `Division ${toBeDel?.divisionName} deleted succssfully !!`,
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


  return (
    <>
      <ReactTable
        tableData={data && data.length > 0 ? data : []}
        columns={columns}
        isCreateVisible={true}
        onCreate={handleOnCreate}
        onEdit={(row) => handleOnEdit(row)}
        onDelete={(row) => handleOnDelete(row)}
        onExport={()=>handleExport("Division Master",columns,data,filters,"divisionId")}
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
        title={toBeDel?.userDisplayName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default DivisionMaster;
