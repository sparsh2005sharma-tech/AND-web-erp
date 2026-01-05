import { useEffect, useState, useMemo } from "react";
import {
  useDeleteComponentMutation,
  useGetComponentQuery,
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

const ComponentMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetComponentQuery(filters);
  const { data: cmpGrp } = useGetCmpGrpCboQuery(
    {
      WhereCondition: `Exists(Select Component.ComponentId FROM Component WHERE Component.ComponentGroupId=ComponentGroup.ComponentGroupId)`,
    },
    { skip: !openFilterModal }
  );
  const [toBeDel, setToBeDel] = useState({});
  const [deleteComponent] = useDeleteComponentMutation();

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
        accessorKey: "componentName",
        ...commonParams,
      },
      {
        header: "Alias",
        accessorKey: "componentAlia",
        ...commonParams,
      },
      {
        header: "Group",
        accessorKey: "componentGroupName",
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
        accessorKey: "sizeEffective",
        header: "Size Effective",
        type: "bool",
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
      key: "componentId",
      label: "Component",
      idKey: "componentId",
      labelKey: "componentName",
      type: "cbo",
      data: data,
    },
    {
      key: "ComponentGroupId",
      label: "Group",
      type: "cbo",
      data: cmpGrp,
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
    navigate(pathNames.CreateOrEditCmp);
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
        path: pathNames.CreateOrEditCmp,
      })
    );
    navigate(pathNames.CreateOrEditCmp);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteComponent(toBeDel?.componentId).unwrap();
      dispatch(
        showToast({
          message: `Component ${toBeDel?.componentName} deleted succssfully !!`,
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
          handleExport("Component", columns, data, filters, "componentId")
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
        title={toBeDel?.componentName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default ComponentMaster;
