import React, { useMemo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ReactTable, ApiFilters, ConfirmDialog } from "@/common";
import {
  useDeleteUserMutation,
  useGetUserCboQuery,
  useGetUsersQuery,
} from "@/services/authServices";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import {
  EditAction,
  commonParams,
  formatDate,
  formatFinancialYear,
  formatFullDateTime,
  getMaxLenForAllCol,
} from "@/utilities/utils";
import pathNames from "@/utilities/pathNames";
import { localStorageKeys } from "@/utilities/constant";
import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";
import { useGetFinYearCboQuery } from "@/services/masterServices/finYearServices";
import { useGetCompanyCboQuery } from "@/services/masterServices/companyServices";
import { useGetUserTypeCboQuery } from "@/services/masterServices/userTypeServices";

const UserMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { visibleCols } = useSelector((state) => state.common);
  const { user_details:{userName=""}={}  } = useSelector((state) => state.auth);
  const [groupedData, setGroupedData] = useState([]);
  const [filters, setFilters] = useState({});
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [toBeDel, setToBeDel] = useState({});
  const [deleteUser] = useDeleteUserMutation();
  const { data, isLoading, isError, error } = useGetUsersQuery(filters);
  const { data: userData } = useGetUserCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: divData } = useGetDivisionCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: finYearData } = useGetFinYearCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: compData } = useGetCompanyCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: typeData } = useGetUserTypeCboQuery(undefined, {
    skip: !openFilterModal,
  });

  const columns = useMemo(
    () => [
      {
        header: "Actions",
        id: "edit",
        cell: EditAction,
        enablePinning: false,
        delDisable:(r)=>{
          const {referenceExists=false,userName:rnm=""} = r?.original ?? {}
        return  referenceExists || rnm===userName
        
        },
        meta: {
          className: "cell-center",
        },
      },
      {
        accessorKey: "companyName",
        header: "Company",
        ...commonParams,
      },
      {
        accessorKey: "userDisplayName",
        header: "Name",
        ...commonParams,
      },
      {
        accessorKey: "userName",
        header: "Username",
        ...commonParams,
      },
      {
        accessorKey: "typeName",
        header: "User Type",
        ...commonParams,
      },
      {
        accessorKey: "signatureImageUrl",
        header: "Signature",
        type: "img",
        ...commonParams,
      },
      {
        accessorKey: "divisions",
        header: "Divisions",
        cell: (cell) => {
          const value = cell.getValue();
          return (
            <table>
              <tbody>
                {value
                  ?.sort((a, b) => a.fsNo - b.fsNo)
                  .map((div, index) => (
                    <tr key={index}>
                      <td>{div.divisionName}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          );
        },
        ...commonParams,
      },
      {
        accessorKey: "finYears",
        header: "Fin Year",
        cell: (cell) => {
          const value = cell.getValue();
          return (
            <table>
              <tbody>
                {value
                  ?.sort((a, b) => a.fsNo - b.fsNo)
                  .map((fin, index) => (
                    <tr key={index}>
                      <td>{formatFinancialYear(fin.finYearName)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          );
        },
        ...commonParams,
      },
      {
        accessorKey: "userEmailId",
        header: "Email",
        ...commonParams,
      },
      // {
      //   accessorKey: "emailServerName",
      //   header: "Email Server",
      //   ...commonParams,
      // },
      // {
      //   accessorKey: "emailServerPortNo",
      //   header: "Server Port",
      //   ...commonParams,
      // },
      // {
      //   accessorKey: "securitySSL",
      //   header: "SSL",
      //   ...commonParams,
      // },
      // {
      //   accessorKey: "securityTLS",
      //   header: "TLS",
      //   ...commonParams,
      // },
      // {
      //   accessorKey: "signatureWidth",
      //   header: "Sign Width",
      //   ...commonParams,
      // },
      // {
      //   accessorKey: "signatureHeight",
      //   header: "Sign Height",
      //   ...commonParams,
      // },
      // {
      //   accessorKey: "emailBottomDescription",
      //   header: "Bottom Desc",
      //   ...commonParams,
      // },
      {
        accessorKey: "createBy",
        header: "Created By",
        ...commonParams,
      },
      {
        accessorKey: "createDate",
        header: "Created At",
        type: "date",
        ...commonParams,
      },
      {
        accessorKey: "modifyBy",
        header: "Modify By",
        ...commonParams,
      },
      {
        accessorKey: "modifyDate",
        header: "Modified At",
        type: "date",
        ...commonParams,
      },
    ],
    []
  );

  const GroupFilterOptions = [
    {
      key: "UserId",
      label: "Username",
      idKey: "id",
      type: "cbo",
      data: userData,
    },
    {
      key: "DivisionId",
      label: "Division",
      idKey: "id",
      type: "cbo",
      data: divData,
    },
    {
      key: "FinYearId",
      label: "Fin Year",
      idKey: "id",
      type: "cbo",
      isFinYear: true,
      data: finYearData,
    },
    {
      key: "TypeId",
      label: "User Type",
      idKey: "id",
      type: "cbo",
      data: typeData,
    },
    {
      key: "CompanyId",
      label: "Company",
      idKey: "id",
      type: "cbo",
      data: compData,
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

  const groupUsersByUserId = useMemo(() => {
    if (!data || data.length === 0) return [];

    const groupedData = {};

    data.forEach((user) => {
      if (!user || !user.userId) return;
      const {
        entryId,
        fsNo,
        divisionId,
        divisionName,
        finYearId,
        finYearName,
        ...userData
      } = user;

      if (!groupedData[user.userId]) {
        groupedData[user.userId] = {
          ...userData,
          divisions: [],
          finYears: [],
        };
      }

      groupedData[user.userId].divisions.push({
        entryId,
        fsNo,
        divisionId,
        divisionName,
        finYearId,
        finYearName,
      });

      groupedData[user.userId].finYears.push({
        entryId,
        fsNo,
        divisionId,
        divisionName,
        finYearId,
        finYearName,
      });
    });

    return Object.values(groupedData);
  }, [data]);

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
      setGroupedData(groupUsersByUserId || []);
      dispatch(setLoader(false));
    }
  }, [isLoading, isError, data]);

  const handleOnCreate = () => {
    navigate(pathNames.CreateOrEditUserMaster);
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
        path: pathNames.CreateOrEditUserMaster,
      })
    );
    navigate(pathNames.CreateOrEditUserMaster);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await deleteUser(toBeDel?.userId);
      dispatch(
        showToast({
          message: `User ${toBeDel?.userDisplayName} deleted succssfully !!`,
        })
      );
    } catch (error) {
      dispatch(
        showToast({
          message: error?.message ?? error?.data?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } finally {
      dispatch(setLoader(false));
      setOpenDeleteModal(false);
    }
  };

  const exportToExcel = async () => {
  const ExcelJS = await import("exceljs/dist/exceljs.min.js");
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Users Master");

    const headers = [
      "Sr No",
      ...columns.filter((col) => !col?.disable).map((col) => col.header),
    ];

    const allColumns = [
      { key: "srNo" },
      ...columns
        .filter((col) => !col?.disable)
        .map((col) => ({ key: col.accessorKey })),
    ];

    const getColumnLetters = (count) => {
      let letters = "";
      let dividend = count;
      let modulo;
      while (dividend > 0) {
        modulo = dividend % 26;
        letters = String.fromCharCode(65 + modulo) + letters;
        dividend = Math.floor((dividend - modulo) / 26);
      }

      return letters;
    };
    const visibleColumnCount = visibleCols.length;
    const columnLetters = getColumnLetters(visibleColumnCount);

    worksheet.mergeCells(`A1:${columnLetters}2`);
    const titleRow = worksheet.getCell("A1");
    titleRow.value = `User Details`;

    const headerRow = worksheet.getRow(3);
    headerRow.font = { bold: true };
    headerRow.alignment = { vertical: "middle" };

    const headersToExp = [
      "Sr No",
      ...headers.filter((acc, i) =>
        visibleCols.some((col) => col.key === allColumns[i].key)
      ),
    ];

    headerRow.values = headersToExp;

    const colToExp = [{ key: "srNo" }, ...visibleCols];
    const filteredColumns = allColumns.filter((col) =>
      colToExp.some((visibleCol) => visibleCol.key === col.key)
    );
    worksheet.columns = filteredColumns;

    let lastUserId = "";
    let currentSrNo = 0;
    data?.forEach((user) => {
      if (user.userId !== lastUserId) {
        lastUserId = user.userId;
        currentSrNo++;
      }
      worksheet.addRow({
        srNo: currentSrNo,
        companyName: user?.companyName ?? "",
        userDisplayName: user?.userDisplayName ?? "",
        userName: user?.userName ?? "",
        typeName: user?.typeName ?? "",
        signatureImageUrl: user?.signatureImageUrl ?? "",
        divisions: user?.divisionName ?? "",
        finYears: formatFinancialYear(user?.finYearName) || "",
        userEmailId: user?.userEmailId ?? "",
        emailServerName: user?.emailServerName ?? "",
        emailServerPortNo: user?.emailServerPortNo ?? "",
        securitySSL: user?.securitySSL ?? "",
        securityTLS: user?.securityTLS ?? "",
        signatureWidth: user?.signatureWidth ?? "",
        signatureHeight: user?.signatureHeight ?? "",
        emailBottomDescription: user?.emailBottomDescription ?? "",
        createBy: user?.createBy ?? "",
        createDate: formatDate(user?.createDate) || "",
        modifyBy: user?.modifyBy ?? "",
        modifyDate: formatDate(user?.modifyDate) || "",
      });
    });

    const maxLengths = getMaxLenForAllCol(worksheet);

    Object.keys(maxLengths).forEach((colLetter) => {
      const colIndex = worksheet.getColumn(colLetter)?.number;
      worksheet.getColumn(colIndex).width = maxLengths[colLetter];
    });

    worksheet.eachRow({ includeEmpty: true }, (row) => {
      row.eachCell({ includeEmpty: true }, (cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });

    titleRow.font = { bold: true, size: 13 };
    titleRow.alignment = { vertical: "middle", horizontal: "left" };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `UserMaster ${formatFullDateTime(new Date())}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <ReactTable
        tableData={
          data && groupedData && groupedData.length > 0 ? groupedData : []
        }
        columns={columns}
        isCreateVisible={true}
        onCreate={handleOnCreate}
        onEdit={(row) => handleOnEdit(row)}
        onDelete={(row) => handleOnDelete(row)}
        onExport={exportToExcel}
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
        title={toBeDel?.userDisplayName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default UserMaster;
