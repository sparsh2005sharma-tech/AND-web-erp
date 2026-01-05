import { useEffect, useState, useMemo } from "react";
import {
  useDeletePrdGrpMutation,
  useGetPrdGrpQuery,
  useGetPrdGrpCboQuery,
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

const PrdGrpMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetPrdGrpQuery(filters);
  const { data: prdGrpData } = useGetPrdGrpCboQuery(undefined, {
    skip: !openFilterModal,
    refetchOnMountOrArgChange:true
  });
  const [toBeDel, setToBeDel] = useState({});
  const [deletePrdGrp] = useDeletePrdGrpMutation();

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
        accessorKey: "groupName",
        ...commonParams,
      },
      {
        header: "Alias",
        accessorKey: "groupAlia",
        ...commonParams,
      },
      {
        accessorKey: "originalName",
        header: "Original Name",
        ...commonParams,
      },
      {
        accessorKey: "printOrder",
        header: "Print Order",
        meta: {
          className: "cell-right",
        },
        ...commonParams,
      },
      {
        accessorKey: "purchaseOrderRequired",
        header: "P.O. Required",
        type: "bool",
        ...commonParams,
      },
      {
        accessorKey: "saleOrderRequired",
        header: "Sale Ord Required",
        type: "bool",
        ...commonParams,
      },
      {
        accessorKey: "jobRequired",
        header: "Job Required",
        type: "bool",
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
      label: "Product Group",
      idKey: "groupId",
      labelKey: "groupName",
      type: "cbo",
      data: prdGrpData,
    },
    {
      key: "GroupAlia",
      label: "Alias",
    },
    {
      key: "PurchaseOrderRequired",
      label: "P.O. Required",
      data: [
        { id: "YES", name: "Yes" },
        { id: "NO", name: "No" },
      ],
      type: "cbo",
    },
    {
      key: "SaleOrderRequired",
      label: "Sale Ord Required ",
      data: [
        { id: "YES", name: "Yes" },
        { id: "NO", name: "No" },
      ],
      type: "cbo",
    },
    {
      key: "JobRequired",
      label: "Job Required",
      data: [
        { id: "YES", name: "Yes" },
        { id: "NO", name: "No" },
      ],
      type: "cbo",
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
    navigate(pathNames.CreateOrEditPrdGrp);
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
        path: pathNames.CreateOrEditPrdGrp,
      })
    );
    navigate(pathNames.CreateOrEditPrdGrp);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deletePrdGrp(toBeDel?.groupId).unwrap();
      dispatch(
        showToast({
          message: `Product Group ${toBeDel?.groupName} deleted succssfully !!`,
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
          handleExport("Product Group", columns, data, filters, "groupId")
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

export default PrdGrpMaster;
