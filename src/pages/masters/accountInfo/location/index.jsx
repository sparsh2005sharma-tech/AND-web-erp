import { useEffect, useState, useMemo } from "react";
import {
  useDeleteLocationMutation,
  useGetLocationQuery,
  useGetLocationCboQuery,
} from "@/services/masterServices/locationServices";
import { useGetStoreCboQuery } from "@/services/masterServices/productInfo";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { commonParams, EditAction, handleExport } from "@/utilities/utils";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import { ConfirmDialog, ReactTable,ApiFilters } from "@/common";
import { localStorageKeys } from "@/utilities/constant";

const LocationMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetLocationQuery(filters);
  const { data: locationData } = useGetLocationCboQuery({DeactiveType:"AL"}, {
    skip: !openFilterModal,
  });
  const { data: storeData } = useGetStoreCboQuery({DeactiveType:"AL"}, {
    skip: !openFilterModal,
  });
  const [toBeDel, setToBeDel] = useState({});
  const [deleteLocation] = useDeleteLocationMutation();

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
        header: "Location Name",
        accessorKey: "locationName",
        ...commonParams,
      },
      {
        accessorKey: "locationAlia",
        header: "Alias",
        ...commonParams,
      },
      {
        header: "Store Name",
        accessorKey: "storeName",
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
      key: "LocationId",
      label: "Location",
      idKey: "id",
      type: "cbo",
      data: locationData,
    },
    {
      key: "StoreId",
      label: "Store",
      idKey: "storeId",
      labelKey:"storeName",
      type: "cbo",
      data: storeData,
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
    }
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
    navigate(pathNames.CreateOrEditLocation);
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
        path: pathNames.CreateOrEditLocation,
      })
    );
    navigate(pathNames.CreateOrEditLocation);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      const res = await deleteLocation(toBeDel?.locationId);
      if (!res.ok) {
        throw res?.error;
      }
      dispatch(
        showToast({
          message: `Location ${toBeDel?.locationName} deleted succssfully !!`,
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
        onExport={()=>handleExport("Location Master",columns,data,filters,"locationId")}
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
        title={toBeDel?.locationName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default LocationMaster;
