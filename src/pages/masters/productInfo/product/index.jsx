import { useEffect, useState, useMemo } from "react";
import {
  useDeleteProductMutation,
  useGetProductQuery,
} from "@/services/masterServices/productInfo";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  commonParams,
  EditAction,
  getObj,
} from "@/utilities/utils";
import {
  setIsInitailLoad,
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import pathNames from "@/utilities/pathNames";
import { ConfirmDialog, ReactTable } from "@/common";
import { localStorageKeys, productClasses } from "@/utilities/constant";
import ProductFilters from "./filters";
import ExcelModal from "./ExcelModal";

const Product = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
    const { fin_year } = useSelector((state) => state.auth);
  const [filters, setFilters] = useState({});
  const { isInitialLoad } = useSelector((state) => state.common);
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openExcelModal, setOpenExcelModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const { data, isFetching, isError, error } = useGetProductQuery(filters, {
    skip: isInitialLoad,
  });
  const [toBeDel, setToBeDel] = useState({});
  const [deletePrd] = useDeleteProductMutation();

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
        accessorKey: "productName",
        ...commonParams,
      },
      {
        header: "Alias",
        accessorKey: "productAlia",
        ...commonParams,
      },
      {
        accessorKey: "productGroupName",
        header: "Group",
        ...commonParams,
      },
      {
        accessorKey: "productClass",
        header: "Class",
        cell: ({ getValue }) =>
          productClasses.find((cls) => cls.id === getValue())?.name ??
          getValue(),
        ...commonParams,
      },
      {
        accessorKey: "uom",
        header: "Uom (Primary/Sec)",
        cell: ({ row: { original: r } }) =>
          `${r?.uomSymbolMain}/${r?.uomSymbolSub}`,
        ...commonParams,
      },
      {
        accessorKey: "commodityName",
        header: "Gst Commodity",
        ...commonParams,
      },
      {
        accessorKey: "levels",
        header: "Levels (min - max)",
        ...commonParams,

        cell: ({ row: { original: r } }) =>
          `${r?.minimumLevel} - ${r?.maximumLevel}`,
        meta: {
          className: "cell-right",
        },
      },
      {
        accessorKey: "masterRate",
        header: "Master Rate",
        type: "amt",
        meta: {
          className: "cell-right",
        },
        ...commonParams,
      },
      {
        accessorKey: "productMRP",
        header: "Mrp",
        type: "amt",
        meta: {
          className: "cell-right",
        },
        ...commonParams,
      },
      {
        accessorKey: "productDescriptionEnglish",
        header: "Description",
        type: "rem",
        isVisible: false,
        ...commonParams,
      },
      {
        accessorKey: "productDescriptionHindi",
        header: "Description (Hindi)",
        type: "rem",
        isVisible: false,
        ...commonParams,
      },
      {
        accessorKey: "productRemark",
        header: "Remark",
        type: "rem",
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
    navigate(pathNames.CreateOrEditPrd);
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
        path: pathNames.CreateOrEditPrd,
      })
    );
    navigate(pathNames.CreateOrEditPrd);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deletePrd({ id: toBeDel?.productId, finYear: fin_year }).unwrap();
      dispatch(
        showToast({
          message: `Product ${toBeDel?.productName} deleted succssfully !!`,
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
          onExport={() => setOpenExcelModal(true)}
          // handleExport("Product", columns, data, filters, "productId")
          onFilterClick={() => setOpenFilterModal(true)}
        />
      )}

      <ProductFilters
        isModal={!isInitialLoad}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onApply={(f) => handleFilters(f)}
      />
      <ConfirmDialog
        title={toBeDel?.productName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
      <ExcelModal
        isOpen={openExcelModal}
        onClose={() => setOpenExcelModal(false)}
        filters={filters}
        data={data || []}
      />
    </>
  );
};

export default Product;
