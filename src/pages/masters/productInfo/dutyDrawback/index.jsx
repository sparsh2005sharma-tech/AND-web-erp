import React, { useMemo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ReactTable, ConfirmDialog, ApiFilters } from "@/common";
import {
  useGetDDBQuery,
  useGetDDBCboQuery,
  useDeleteDDBMutation,
} from "@/services/masterServices/productInfo";
import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import {
  EditAction,
  commonParams,
  handleExport,
  textShorter,
} from "@/utilities/utils";
import { localStorageKeys } from "@/utilities/constant";
import pathNames from "@/utilities/pathNames";

const DDBMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { visibleCols } = useSelector((state) => state.common);
  const [filters, setFilters] = useState({
    withDivision: "No",
  });
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [toBeDel, setToBeDel] = useState({});
  const [deleteDDB] = useDeleteDDBMutation();
  const { data, isLoading, isError, error } = useGetDDBQuery(filters);
  const { data: ddbData } = useGetDDBCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: divData } = useGetDivisionCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        enablePinning: false,
        isRepeat: false,
        meta: {
          className: "cell-center",
        },
      },
      {
        accessorKey: "divisionName",
        header: "Division",
        disable: filters?.withDivision !== "Yes",
        enablePinning: false,
      },
      {
        accessorKey: "ddbName",
        header: "DDB",
        enablePinning: false,
        isRepeat: false,
      },
      {
        accessorKey: "ddbAlia",
        header: "Alias",
        isRepeat: false,
        ...commonParams,
      },
      {
        accessorKey: "ddbDescription",
        header: "Descriptiom",
        isRepeat: false,
        ...commonParams,
        cell: (cell) => {
          const val = cell.getValue();
          return textShorter(val, 30);
        },
      },

      {
        accessorKey: "dactiveDate",
        header: "Deactivate Date",
        ...commonParams,
        isRepeat: false,
        type: "date",
      },
      {
        accessorKey: "createBy",
        header: "Created By",
        ...commonParams,
        isRepeat: false,
      },
      {
        accessorKey: "createDate",
        header: "Created Date",
        ...commonParams,
        isRepeat: false,
        type: "date",
      },
      {
        accessorKey: "modifyBy",
        header: "Modified By",
        ...commonParams,
        isRepeat: false,
      },
      {
        accessorKey: "modifyDate",
        header: "Modified Date",
        ...commonParams,
        isRepeat: false,
        type: "date",
      },
    ],
    [filters?.withDivision]
  );

  const GroupFilterOptions = [
    {
      key: "ddbId",
      label: "DDB",
      idKey: "id",
      type: "cbo",
      data: ddbData,
    },
    {
      key: "DivisionId",
      label: "Division",
      idKey: "id",
      type: "cbo",
      data: divData,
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
    {
      key: "withDivision",
      label: "With Division",
      type: "radio",
      op: [
        { label: "Yes", value: "Yes" },
        { label: "No", value: "No" },
      ],
      initialValue: "Yes",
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
    navigate(pathNames.CreateOrEditDDB);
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
        path: pathNames.CreateOrEditDDB,
      })
    );
    navigate(pathNames.CreateOrEditDDB);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteDDB(toBeDel?.ddbId);
      dispatch(
        showToast({
          message: `Duty Drawback ${toBeDel?.ddbName} deleted succssfully !!`,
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

  // const exportToExcel = async () => {
  //   const workbook = new ExcelJS.Workbook();
  //   const worksheet = workbook.addWorksheet("DDB Master");

  //   const headers = [
  //     "Sr No",
  //     ...columns.filter((col) => !col?.disable).map((col) => col.header),
  //   ];

  //   const allColumns = [
  //     { key: "srNo" },
  //     ...columns
  //       .filter((col) => !col?.disable)
  //       .map((col) => ({ key: col.accessorKey })),
  //   ];

  //   const getColumnLetters = (count) => {
  //     let letters = "";
  //     let dividend = count;
  //     let modulo;
  //     while (dividend > 0) {
  //       modulo = dividend % 26;
  //       letters = String.fromCharCode(65 + modulo) + letters;
  //       dividend = Math.floor((dividend - modulo) / 26);
  //     }

  //     return letters;
  //   };
  //   const visibleColumnCount = visibleCols.length;
  //   const columnLetters = getColumnLetters(visibleColumnCount);

  //   worksheet.mergeCells(`A1:${columnLetters}2`);
  //   const titleRow = worksheet.getCell("A1");
  //   titleRow.value = `State Master`;

  //   const headerRow = worksheet.getRow(3);
  //   headerRow.font = { bold: true };
  //   headerRow.alignment = { vertical: "middle" };

  //   const headersToExp = [
  //     "Sr No",
  //     ...headers.filter((acc, i) =>
  //       visibleCols.some((col) => col.key === allColumns[i].key)
  //     ),
  //   ];

  //   headerRow.values = headersToExp;

  //   const colToExp = [{ key: "srNo" }, ...visibleCols];
  //   const filteredColumns = allColumns.filter((col) =>
  //     colToExp.some((visibleCol) => visibleCol.key === col.key)
  //   );
  //   worksheet.columns = filteredColumns;

  //   let lastStateId = "";
  //   let currentSrNo = 0;
  //   data?.forEach((stte) => {
  //     if (stte.stateId !== lastStateId) {
  //       lastStateId = stte.stateId;
  //       currentSrNo++;
  //     }
  //     worksheet.addRow({
  //       srNo: currentSrNo,
  //       stateName: stte?.stateName ?? "",
  //       stateAlia: stte?.stateAlia ?? "",
  //       stateOfOrigin: stte?.stateOfOrigin ?? "",
  //       divisionName: stte?.divisionName ?? "",
  //       dactiveDate: formatDate(stte?.dactiveDate) || "",
  //       createBy: stte?.createBy ?? "",
  //       createDate: formatDate(stte?.createDate) || "",
  //       modifyBy: stte?.modifyBy ?? "",
  //       modifyDate: formatDate(stte?.modifyDate) || "",
  //     });
  //   });

  //   const maxLengths = getMaxLenForAllCol(worksheet);

  //   Object.keys(maxLengths).forEach((colLetter) => {
  //     const colIndex = worksheet.getColumn(colLetter)?.number;
  //     worksheet.getColumn(colIndex).width = maxLengths[colLetter];
  //   });

  //   worksheet.eachRow({ includeEmpty: true }, (row) => {
  //     row.eachCell({ includeEmpty: true }, (cell) => {
  //       cell.border = {
  //         top: { style: "thin" },
  //         left: { style: "thin" },
  //         bottom: { style: "thin" },
  //         right: { style: "thin" },
  //       };
  //     });
  //   });

  //   titleRow.font = { bold: true, size: 13 };
  //   titleRow.alignment = { vertical: "middle", horizontal: "left" };

  //   const buffer = await workbook.xlsx.writeBuffer();
  //   const blob = new Blob([buffer], {
  //     type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //   });
  //   const url = URL.createObjectURL(blob);

  //   const a = document.createElement("a");
  //   a.href = url;
  //   a.download = `StateMaster ${formatFullDateTime(new Date())}.xlsx`;
  //   document.body.appendChild(a);
  //   a.click();
  //   document.body.removeChild(a);
  //   URL.revokeObjectURL(url);
  // };

  return (
    <>
      <ReactTable
        tableData={data && data?.length > 0 ? data : []}
        columns={columns}
        isCreateVisible={true}
        onCreate={handleOnCreate}
        onEdit={(row) => handleOnEdit(row)}
        onDelete={(row) => handleOnDelete(row)}
        onExport={()=>handleExport("DutyDrawback",columns,data,filters,"ddbId")}
        onFilterClick={() => setOpenFilterModal(true)}
        columnsToCompare={["ddbId"]}
      />

      <ApiFilters
        options={GroupFilterOptions}
        isModel={true}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onFilter={(filt) => setFilters(filt)}
      />
      <ConfirmDialog
        title={toBeDel?.ddbName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default DDBMaster;
