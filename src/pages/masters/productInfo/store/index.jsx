import { useEffect, useState, useMemo } from "react";
import {
  useDeleteStoreMutation,
  useGetStoreQuery,
  useGetStoreCboQuery,
} from "@/services/masterServices/productInfo";
import { useGetStateCboQuery } from "@/services/masterServices/stateServices";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { commonParams, EditAction, handleExport } from "@/utilities/utils";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import ApiFilters from "@/common/apiFilters";
import { ConfirmDialog, ReactTable } from "@/common";
import { localStorageKeys } from "@/utilities/constant";

const StoreMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetStoreQuery(filters);
  const { data: storeData } = useGetStoreCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: stateData } = useGetStateCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const [toBeDel, setToBeDel] = useState({});
  const [deleteStore] = useDeleteStoreMutation();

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
        header: "Store Name",
        accessorKey: "storeName",
        enablePinning: false,
      },
      {
        accessorKey: "storeAlia",
        header: "Alias",
        ...commonParams,
      },
      {
        accessorKey: "storeType",
        header: "Type",
        ...commonParams,
      },
      {
        header: "State",
        accessorKey: "stateName",
        ...commonParams,
      },
      {
        header: "Address",
        accessorKey: "storeAddress",
        ...commonParams,
      },
      {
        header: "Pin Code",
        accessorKey: "pinCode",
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
      key: "StoreId",
      label: "Store",
      idKey: "storeId",
      labelKey: "storeName",
      type: "cbo",
      data: storeData,
    },
    {
      key: "StateId",
      label: "State",
      idKey: "id",
      type: "cbo",
      data: stateData,
    },
    {
      key: "PinCode",
      label: "Pin Code",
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
    {
      fromKey: "FDactiveDate",
      toKey: "TDactiveDate",
      label: "Deact. Date",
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
    navigate(pathNames.CreateOrEditStore);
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
        path: pathNames.CreateOrEditStore,
      })
    );
    navigate(pathNames.CreateOrEditStore);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteStore(toBeDel?.storeId).unwrap();
      dispatch(
        showToast({
          message: `State ${toBeDel?.storeName} deleted succssfully !!`,
        })
      );
    } catch (error) {
      console.log("re",error)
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
        onExport={()=>handleExport("Store Master",columns,data,filters,"storeId")}
        onFilterClick={() => setOpenFilterModal(true)}
        columnsToCompare={["storeId"]}
      />

      <ApiFilters
        options={GroupFilterOptions}
        isModel={true}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onFilter={(filt) => setFilters(filt)}
      />
      <ConfirmDialog
        title={toBeDel?.storeName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default StoreMaster;
