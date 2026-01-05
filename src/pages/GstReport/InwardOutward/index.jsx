import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  useDeleteGateEntryMutation,
  useGetGateEntryQuery,
} from "@/services/inout";
import {
  setLoader,
  showToast,
  updatefilterCount,
  setIsInitailLoad,
} from "@/redux/slices/commonSlice";
import { ConfirmDialog, ReactTable } from "@/common";
import pathNames from "@/utilities/pathNames";
import {
  commonParams,
  getObj,
  EditAction,
  handleExport,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";
import POFilters from "./filters";
import GateEntryFilters from "./filters";

const docType = {
  FU: "From Unit",
  OT: "Others",
};

const GateEntry = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isInitialLoad } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({ reportType: "ALL" });
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetGateEntryQuery(filters, {
    skip: isInitialLoad,
  });
  const [toBeDel, setToBeDel] = useState({});
  const [deleteGN] = useDeleteGateEntryMutation();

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
        header: "Mdoc No",
        accessorKey: "mdocNo",
        enablePinning: false,
        isVisible: false,
      },
      {
        accessorKey: "documentNo",
        header: "Doc No",
        ...commonParams,
      },
      {
        accessorKey: "documentDate",
        header: "Doc Date",
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "storeName",
        header: "Unit",
        ...commonParams,
      },
      {
        accessorKey: "documentType",
        header: "Doc Type",
        cell: ({ getValue }) => {
          const v = getValue() || "";
          return docType[v] || v;
        },
        isVisible: false,
        ...commonParams,
      },

      {
        accessorKey: "accountName",
        header: "Party",
        ...commonParams,
      },
      {
        accessorKey: "fromStoreName",
        header: "From Unit",
        // isVisible: false,
        ...commonParams,
      },
      {
        accessorKey: "challanNo",
        header: "Challan No",
        ...commonParams,
      },
      {
        accessorKey: "challanDate",
        header: "Challan Date",
        type:"date",
        ...commonParams,
      },
      {
        accessorKey: "orderNo",
        header: "Order No",
        ...commonParams,
      },
      {
        accessorKey: "orderDate",
        header: "Order Date",
         type:"date",
        ...commonParams,
      },
      {
        accessorKey: "quantity",
        header: "Qty",
        ...commonParams,
      },
      {
        accessorKey: "transportName",
        header: "Transporter",
        ...commonParams,
      },
      {
        accessorKey: "grNo",
        header: "GR No",
        ...commonParams,
      },
      {
        accessorKey: "grDate",
        header: "GR Date",
        ...commonParams,
      },
      {
        accessorKey: "vehicleNo",
        header: "Vehicle No",
        ...commonParams,
      },
      {
        accessorKey: "driverName",
        header: "Driver Name",
        ...commonParams,
      },
      {
        accessorKey: "productDetail",
        header: "Particulars",
        type:"rem",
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
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "modifyBy",
        header: "Modified By",
        ...commonParams,
      },
      {
        accessorKey: "modifyDate",
        header: "Modified Date",
        type: "date",
        ...commonParams,
      },
    ],
    []
  );

  useEffect(() => {
    dispatch(setIsInitailLoad(true));
  }, [window.onblur]);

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
    navigate(pathNames.CreateOrEditGateEntry);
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
        path: pathNames.CreateOrEditGateEntry,
      })
    );
    navigate(pathNames.CreateOrEditGateEntry);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteGN(toBeDel?.mdocNo).unwrap();
      dispatch(
        showToast({
          message: `Gate Entry deleted succssfully !!`,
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

  function handleFilters(fl) {
    setFilters(fl);
    if (isInitialLoad) {
      dispatch(setIsInitailLoad(false));
    } else {
      setOpenFilterModal(false);
    }
  }

  return (
    <>
      {!isInitialLoad && (
        <ReactTable
          tableData={data && data?.length > 0 ? data : []}
          columns={columns}
          isCreateVisible={true}
          onCreate={handleOnCreate}
          onEdit={(row) => handleOnEdit(row)}
          onDelete={(row) => handleOnDelete(row)}
          onExport={() =>
            handleExport("Gate Entry", columns, data, filters, "mdocNo")
          }
          onFilterClick={() => setOpenFilterModal(true)}
          //   columnsToCompare={["mdocNo"]}
        />
      )}

      <GateEntryFilters
        isModal={!isInitialLoad}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onApply={(f) => handleFilters(f)}
      />
      <ConfirmDialog
        title={"gate entry"}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default GateEntry;
