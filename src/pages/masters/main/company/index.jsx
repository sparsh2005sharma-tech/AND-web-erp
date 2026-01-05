import React, { useMemo, useEffect } from "react";
import { useDispatch } from "react-redux";
import { ReactTable } from "@/common";
import { useGetCompanyQuery } from "@/services/masterServices/companyServices";
import { setLoader, showToast } from "@/redux/slices/commonSlice";

const CompanyMaster = () => {
  const dispatch = useDispatch();
  const { data, isLoading, isError, error } = useGetCompanyQuery();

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
        accessorKey: "companyName",
        header: "Company",
        enableGrouping: false,
        enablePinning: false,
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
          message: error?.message ?? "Something Went Wrong",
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

export default CompanyMaster;
