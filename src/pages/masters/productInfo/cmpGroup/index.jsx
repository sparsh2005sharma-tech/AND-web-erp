import { useEffect, useState, useMemo } from "react";
import {
  useDeleteCmpGrpMutation,
  useGetCmpGrpQuery,
  useGetCmpGrpCboQuery,
} from "@/services/masterServices/productInfo";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  commonParams,
  EditAction,
  getObj,
  handleExport,
} from "@/utilities/utils";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import ApiFilters from "@/common/apiFilters";
import { ConfirmDialog, ReactTable } from "@/common";
import { localStorageKeys } from "@/utilities/constant";

const CmpGrpMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetCmpGrpQuery(filters);
  const { data: CmpGrpData } = useGetCmpGrpCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const [toBeDel, setToBeDel] = useState({});
  const [deleteCmpGrp] = useDeleteCmpGrpMutation();

  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        delDisable: (row) => row.original.primaryGroup === "Y",
        ...commonParams,
        meta: {
          className: "cell-center",
        },
      },
      {
        header: "Name",
        accessorKey: "componentGroupName",
        ...commonParams,
      },
      {
        header: "Alias",
        accessorKey: "componentGroupAlia",
        ...commonParams,
      },
      {
        accessorKey: "printingOrder",
        header: "Print Order",
        meta: {
          className: "cell-right",
        },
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
      key: "componentGroupId",
      label: "Component Group",
      type: "cbo",
      data: CmpGrpData,
    },
    {
      fromKey: "FDactiveDate",
      toKey: "TDactiveDate",
      label: "Deactivation Date",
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
    navigate(pathNames.CreateOrEditCmpGrp);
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
        path: pathNames.CreateOrEditCmpGrp,
      })
    );
    navigate(pathNames.CreateOrEditCmpGrp);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteCmpGrp(toBeDel?.componentGroupId).unwrap();
      dispatch(
        showToast({
          message: `Component Group ${toBeDel?.componentGroupName} deleted succssfully !!`,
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
          handleExport(
            "Component Group",
            columns,
            data,
            filters,
            "componentGroupId"
          )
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
        title={toBeDel?.componentGroupName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default CmpGrpMaster;
