import { useEffect, useState, useMemo } from "react";
import {
  useGetAccGrpQuery,
  useGetAccGrpCboQuery,
  useDeleteAccGrpMutation,
} from "@/services/masterServices/accInfoServices";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  commonParams,
  EditAction,
  getObj,
  handleExport,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";
import pathNames from "@/utilities/pathNames";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import { ConfirmDialog, ReactTable, ApiFilters } from "@/common";

const AccountGroupMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [delAccGrp] = useDeleteAccGrpMutation();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [toBeDel, setToBeDel] = useState({});
  const { data, isFetching, isError, error } = useGetAccGrpQuery(filters);
  const { data: grpData } = useGetAccGrpCboQuery(undefined, {
    skip: !openFilterModal,
  });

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
        accessorKey: "groupName",
        header: "Name",
        ...commonParams,
      },
      {
        accessorKey: "groupAlia",
        header: "Alias",
        ...commonParams,
      },
      {
        accessorKey: "parentGroupName",
        header: "Under",
        ...commonParams,
      },
      {
        accessorKey: "originalName",
        header: "Original Name",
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
      key: "GroupId",
      label: "Group",
      idKey: "groupId",
      labelKey: "groupName",
      type: "cbo",
      data: grpData,
    },
    {
      key: "GroupAlia",
      label: "Alias",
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
    navigate(pathNames.CreateOrEditAccountGroup);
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
        path: pathNames.CreateOrEditAccountGroup,
      })
    );
    navigate(pathNames.CreateOrEditAccountGroup);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      const res = await delAccGrp(toBeDel?.groupId);
      if (!res.ok) {
        throw res?.error;
      }
      dispatch(
        showToast({
          message: `Group ${toBeDel?.groupName} deleted succssfully !!`,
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
          handleExport("Account Group", columns, data, filters, "groupId")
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
        title={toBeDel?.groupName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default AccountGroupMaster;
