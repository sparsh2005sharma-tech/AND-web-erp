import { useEffect, useState, useMemo } from "react";
import {
  useDeleteGstCmdtMutation,
  useGetGstCmdtQuery,
  useGetGstCmdtCboQuery,
} from "@/services/masterServices/productInfo";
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

const GstCmdtMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetGstCmdtQuery(filters);
  const { data: cmdtData } = useGetGstCmdtCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const [toBeDel, setToBeDel] = useState({});
  const [deleteCmdt] = useDeleteGstCmdtMutation();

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
        header: "Name",
        accessorKey: "commodityName",
        ...commonParams,
      },
      {
        header: "Alias",
        accessorKey: "commodityAlia",
        ...commonParams,
      },
      {
        accessorKey: "commodityType",
        header: "Type",
        cell: ({ getValue }) => {
          const val = getValue();
          let rtn = "";
          switch (val) {
            case "GD":
              rtn = "Inputs";
              break;
            case "SR":
              rtn = "Input Services";
              break;
            case "CS":
              rtn = "Capital Services";
              break;
            case "CG":
              rtn = "Capital Goods";
              break;
            default:
              rtn = val;
              break;
          }
          return rtn;
        },
        ...commonParams,
      },
      {
        accessorKey: "hsnCode",
        header: "Hsn",
        meta: {
          className: "cell-right",
        },
        ...commonParams,
      },
      {
        accessorKey: "cgstPercentage",
        header: "Cgst (%)",
        type:"amt",
        ...commonParams,
      },
      {
        accessorKey: "sgstPercentage",
        header: "Sgst (%)",
        type:"amt",
        ...commonParams,
      },
      {
        accessorKey: "dactiveDate",
        header: "Deactivate Date",
        type: "date",
        isVisible: false,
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
      key: "CommodityId",
      label: "Gst Commodity",
      type: "cbo",
      data: cmdtData,
    },
    {
      key: "CommodityType",
      label: "Type",
      data: [
        { id: "GD", name: "Inputs" },
        { id: "SR", name: "Input Services" },
        { id: "CS", name: "Capital Services" },
        { id: "CG", name: "Capital Goods" },
      ],
    },
    {
      key: "HsnCode",
      label: "Hsn Code",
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
    navigate(pathNames.CreateOrEditGstCmdt);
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
        path: pathNames.CreateOrEditGstCmdt,
      })
    );
    navigate(pathNames.CreateOrEditGstCmdt);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteCmdt(toBeDel?.commodityId).unwrap();
      dispatch(
        showToast({
          message: `Gst Commodity ${toBeDel?.commodityName} deleted succssfully !!`,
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
        onExport={()=>handleExport("Gst Commodity",columns,data,filters,"commodityId")}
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
        title={toBeDel?.commodityName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default GstCmdtMaster;
