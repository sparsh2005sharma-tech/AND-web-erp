import React, { useMemo, useEffect } from "react";
import { useDispatch } from "react-redux";
import { ReactTable } from "@/common";
import { useGetUserTypeQuery } from "@/services/masterServices/userTypeServices";
import { setLoader, showToast } from "@/redux/slices/commonSlice";

const UserTypeMaster = () => {
  const dispatch = useDispatch();
  const { data, isLoading, isError, error } = useGetUserTypeQuery();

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
        accessorKey: "typeName",
        header: "User Type",
        enableGrouping: false,
        enablePinning: false,
      }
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

export default UserTypeMaster;
