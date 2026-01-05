import { useEffect, useState, useMemo } from "react";
import {
  useGetAccHeadQuery,
  useGetAccHeadCboQuery,
  useDeleteAccHeadMutation,
  useGetAccGrpCboQuery,
} from "@/services/masterServices/accInfoServices";
import { useGetAreaCboQuery } from "@/services/masterServices/areaServices";
import { useGetStateCboQuery } from "@/services/masterServices/stateServices";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  commonParams,
  EditAction,
  getObj,
  handleExport,
} from "@/utilities/utils";
import {
  accType,
  gstrUploadType,
  localStorageKeys,
  reconcileType,
} from "@/utilities/constant";
import pathNames from "@/utilities/pathNames";
import {
  setLoader,
  showToast,
  updatefilterCount,
} from "@/redux/slices/commonSlice";
import { ConfirmDialog, ReactTable, ApiFilters } from "@/common";
import { useGetGstCmdtCboQuery } from "@/services/masterServices/productInfo";

const AccountGroupMaster = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [delAcc] = useDeleteAccHeadMutation();
  const { fin_year } = useSelector((state) => state.auth);
  const [filters, setFilters] = useState({
    BillWiseBreakUp: "A",
    GstinNoExists: "A",
    MsmeRegistrationNoExists: "A",
  });
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [toBeDel, setToBeDel] = useState({});
  const { data, isFetching, isError, error } = useGetAccHeadQuery(filters);
  const { data: grpData } = useGetAccGrpCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: headData } = useGetAccHeadCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: areaData } = useGetAreaCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: stateData } = useGetStateCboQuery(undefined, {
    skip: !openFilterModal,
  });
  const { data: cmdtData } = useGetGstCmdtCboQuery(undefined, {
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
        accessorKey: "accountName",
        header: "Name",
        ...commonParams,
      },

      {
        accessorKey: "accountPrintName",
        header: "Print Name",
        isVisible: false,
        ...commonParams,
      },

      {
        accessorKey: "accountAlias",
        header: "Alias",
        ...commonParams,
      },
      {
        accessorKey: "accountAddress",
        header: "Address",
        ...commonParams,
      },
      {
        accessorKey: "phoneNo",
        header: "phone",
        ...commonParams,
      },
      {
        accessorKey: "emailId",
        header: "Email",
        ...commonParams,
      },
      {
        accessorKey: "accountType",
        header: "Type",
        ...commonParams,
        cell: ({ getValue }) => accType.find((a) => a.id === getValue()).name,
      },
      {
        accessorKey: "accountGroupName",
        header: "Group",
        ...commonParams,
      },
      {
        accessorKey: "gstin",
        header: "Gstin",
        ...commonParams,
      },
      {
        accessorKey: "commodityName",
        header: "Commodity",
        ...commonParams,
      },
      {
        accessorKey: "creditDays",
        header: "Credit Days",
        ...commonParams,
      },
      {
        accessorKey: "creditLimit",
        header: "Credit Limit",
        ...commonParams,
      },
      {
        accessorKey: "msmeType",
        header: "Msme Type",
        isVisible: false,
        ...commonParams,
      },
      {
        accessorKey: "msmeRegistrationNo",
        header: "Msme Reg No",
        isVisible: false,
        ...commonParams,
      },
      {
        accessorKey: "gstrUploadType",
        header: "Gstr Upload Type",
        ...commonParams,
        cell: ({ getValue }) =>
          gstrUploadType.find((a) => a.id === getValue()).name,
      },
      {
        accessorKey: "accountReconcileType",
        header: "Reconcile Type",
        ...commonParams,
        cell: ({ getValue }) =>
          reconcileType.find((a) => a.id === getValue()).name,
      },
      {
        accessorKey: "lastAccountReconcileDate",
        header: "Reconcile Date",
        ...commonParams,
        type: "date",
      },
      {
        accessorKey: "billWiseOutstanding",
        header: "BillWise Outstanding",
        type: "bool",
        isVisible: false,
        ...commonParams,
      },
      {
        accessorKey: "subNarration",
        header: "Sub Narration",
        type: "bool",
        isVisible: false,
        ...commonParams,
      },
      {
        accessorKey: "contactPerson",
        header: "Contact Person",
        ...commonParams,
      },
      {
        accessorKey: "accountRemark",
        header: "Remark",
        type: "rem",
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

  const FilterOptions = [
    {
      key: "AccountId",
      label: "Account",
      idKey: "accountId",
      labelKey: "accountName",
      type: "cbo",
      data: headData,
    },
    {
      key: "AccountAlias",
      label: "Alias",
    },
    {
      key: "AccountType",
      label: "Type",
    },
    {
      key: "AccountGroupId",
      label: "Group",
      idKey: "groupId",
      labelKey: "groupName",
      type: "cbo",
      data: grpData,
    },
    {
      key: "AreaId",
      label: "Area",
      type: "cbo",
      data: areaData,
      idKey: "areaId",
      labelKey: "areaName",
    },
    {
      key: "StateId",
      label: "State",
      type: "cbo",
      data: stateData,
    },
    {
      key: "MsmeType",
      label: "Msme Type",
    },
    {
      key: "AccountRemark",
      label: "Remark",
    },
    {
      key: "GstrUploadType",
      label: "Gstr Upload Type",
      type: "cbo",
      data: gstrUploadType,
    },
    {
      key: "AccountReconcileType",
      label: "Reconcile Type",
      type: "cbo",
      data: reconcileType,
    },
    {
      key: "CommodityId",
      label: "Reconcile Type",
      type: "cbo",
      data: cmdtData,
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
      label: "Deactivation Date",
      type: "date",
    },
    {
      fromKey: "FReconcileDate",
      toKey: "TReconcileDate",
      label: "Reconcile Date",
      type: "date",
    },
    {
      key: "BillWiseBreakUp",
      label: "Bill Wise Breakup",
      type: "radio",
      op: [
        { label: "All", value: "A" },
        { label: "Yes", value: "Y" },
        { label: "No", value: "N" },
      ],
      initialValue: "A",
    },
    {
      key: "GstinNoExists",
      label: "Gstin Exists",
      type: "radio",
      op: [
        { label: "All", value: "A" },
        { label: "Yes", value: "Y" },
        { label: "No", value: "N" },
      ],
      initialValue: "A",
    },
    {
      key: "MsmeRegistrationNoExists",
      label: "Msme Exists",
      type: "radio",
      op: [
        { label: "All", value: "A" },
        { label: "Yes", value: "Y" },
        { label: "No", value: "N" },
      ],
      initialValue: "A",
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
    navigate(pathNames.CreateOrEditAccHead);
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
        path: pathNames.CreateOrEditAccHead,
      })
    );
    navigate(pathNames.CreateOrEditAccHead);
  };

  const handleOnDelete = (row) => {
    setToBeDel(row?.original ?? {});
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    dispatch(setLoader(true));
    try {
      await delAcc({ id: toBeDel?.accountId, finYear: fin_year }).unwrap();
      dispatch(
        showToast({
          message: `Account ${toBeDel?.accountName} deleted succssfully !!`,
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
          handleExport("Account Head", columns, data, filters, "accountId")
        }
        onFilterClick={() => setOpenFilterModal(true)}
      />
      <ApiFilters
        options={FilterOptions}
        isModel={true}
        isOpen={openFilterModal}
        onClose={() => setOpenFilterModal(false)}
        onFilter={(filt) => setFilters(filt)}
      />
      <ConfirmDialog
        title={toBeDel?.accountName}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onDelete={handleConfirmDelete}
      />
    </>
  );
};

export default AccountGroupMaster;
