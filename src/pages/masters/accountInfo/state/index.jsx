import React, { useMemo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ReactTable, ConfirmDialog, ApiFilters } from "@/common";
import {
  useGetStateQuery,
  useGetStateCboQuery,
  useDeleteStateMutation,
} from "@/services/masterServices/stateServices";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import {
  EditAction,
  commonParams,
  handleExport,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";
import pathNames from "@/utilities/pathNames";
import { Chip } from "@mui/material";


const StateMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { visibleCols } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [toBeDel, setToBeDel] = useState({});
  const [deleteState]=useDeleteStateMutation();
  const { data, isLoading, isError, error } = useGetStateQuery(filters);
  const { data: stateData } = useGetStateCboQuery({DeactiveType:"AL"}, {
    skip: !openFilterModal,
  });

  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        enablePinning: false,
        isRepeat:false,
        meta: {
          className: "cell-center",
        },
      },
      {
        accessorKey: "stateName",
        header: "State",
        enablePinning: false,
        isRepeat:false,
      },
      {
        accessorKey: "stateAlia",
        header: "Code",
        isRepeat:false,
        ...commonParams,
      },
      {
        accessorKey: "stateOfOrigin",
        header: "Is Origin",
        enablePinning: false,
        isRepeat:false,
                meta: {
          className: "cell-center",
        },
        cell: ({ getValue }) => {
          const value = getValue();
          return(
            <Chip
            label={value === "Y" ? "Yes" : value === "N" ? "No" : "-"}
            color={value==="Y" ? "success" :value === "N" ? "info" : ""}
            variant="light"
            size="medium"
            sx={{borderRadius:10}}
            />
          )
        },
      },
      {
        accessorKey: "dactiveDate",
        header: "Deactivate Date",
        ...commonParams,
        isRepeat:false,
        type: "date",
      },
      {
        accessorKey: "createBy",
        header: "Created By",
        ...commonParams,
        isRepeat:false,
      },
      {
        accessorKey: "createDate",
        header: "Created Date",
        ...commonParams,
        isRepeat:false,
        type: "date",
      },
      {
        accessorKey: "modifyBy",
        header: "Modified By",
        ...commonParams,
        isRepeat:false,
      },
      {
        accessorKey: "modifyDate",
        header: "Modified Date",
        ...commonParams,
        isRepeat:false,
        type: "date",
      },
    ],
    []
  );

  const GroupFilterOptions = [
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
    navigate(pathNames.CreateOrEditState);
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
        path: pathNames.CreateOrEditState,
      })
    );
    navigate(pathNames.CreateOrEditState);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteState(toBeDel?.stateId).unwrap();
      dispatch(
        showToast({
          message: `State ${toBeDel?.stateName} deleted succssfully !!`,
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
        onExport={()=>handleExport("State Master",columns,data,filters,"stateId")}
        onFilterClick={() => setOpenFilterModal(true)}
        columnsToCompare={["stateId"]}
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

export default StateMaster;
