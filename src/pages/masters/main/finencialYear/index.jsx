import React, { useMemo, useEffect } from "react";
import { useDispatch } from "react-redux";
import { ReactTable } from "@/common";
import { useGetFinYearQuery } from "@/services/masterServices/finYearServices";
import { setLoader, showToast } from "@/redux/slices/commonSlice";

const FinYearMaster = () => {
  const dispatch = useDispatch();
  const { data, isLoading, isError, error } = useGetFinYearQuery();

  const columns = useMemo(
    () => [
      // {
      //     header: "Actions",
      //     id: "edit",
      //     cell: EditAction,
      //     enablePinning:false,
      //     meta: {
      //       className: "cell-center",
      //     },
      //   },
      {
        accessorKey: "finYearName",
        header: "Fin Year",
        enableGrouping: false,
        enablePinning: false,
      },
      {
        accessorKey: "yearStartDate",
        header: "Start Date",
        enableGrouping: false,
        enablePinning: false,
        type: "date",
      },
      {
        accessorKey: "yearEndDate",
        header: "End Date",
        enableGrouping: false,
        enablePinning: false,
        type: "date",
      },
    ],
    []
  );

  useEffect(() => {
    if (isLoading) {
      dispatch(setLoader(true));
    } else if (isError) {
      dispatch(setLoader(false));
      dispatch(
        showToast({
          message: error?.message ?? error?.data?.message ??  "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } else {
      dispatch(setLoader(false));
    }
  }, [isLoading, isError]);

  return (
    <ReactTable
      tableData={data && data.length > 0 ? data : []}
      columns={columns}
      isFilterVisible={false}
      isExcelVisible={false}
    />
  );
};

export default FinYearMaster;
