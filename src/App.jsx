import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AppRoutes from "./navigation/AppRoutes";
import AuthRoutes from "./navigation/AuthRoutes";
import ThemeCustomization from "./theme";
import { Toast, Loader, TreeView } from "./common";
import { eventListnerKeys, localStorageKeys } from "./utilities/constant";
import { setLoader, showToast } from "./redux/slices/commonSlice";
import { loginUser, logoutUser } from "./redux/slices/authSlice";
import CreateOrEditInward from "./pages/inout/inward/createOrEdit";

function App() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector((state) => state.auth);
  const { showLoader } = useSelector((state) => state.common);

  useEffect(() => {
    const tokenExpiryListener = window.addEventListener(
      eventListnerKeys.TOKEN_EXPIRED,
      () => {
        dispatch(setLoader(true));

        setTimeout(() => {
          dispatch(logoutUser());
          dispatch(setLoader(false));
          dispatch(
            showToast({
              message: "Session Expired! Please Login again.",
              alert: { variant: "filled", color: "error" },
            })
          );
        }, 500);
      }
    );

    return () => {
      window.removeEventListener(
        eventListnerKeys.TOKEN_EXPIRED,
        tokenExpiryListener
      );
    };
  }, []);

  useEffect(() => {
    const handleRehydration = async () => {
      const access_token = sessionStorage.getItem(
        localStorageKeys.access_token
      );
      const user_details = sessionStorage.getItem(
        localStorageKeys.user_details
      );
      const user_type = sessionStorage.getItem(localStorageKeys.user_type);
      const div = sessionStorage.getItem(localStorageKeys.div);
      const fin = sessionStorage.getItem(localStorageKeys.fin);

      if ((!!access_token && !!user_details && !!user_type) || !!div || !!fin) {
        try {
          dispatch(
            loginUser({
              access_token: access_token ?? "",
              user_details: JSON.parse(user_details) ?? {},
              user_type: user_type ?? "",
              fin_year: parseInt(fin),
              div: JSON.parse(div) ?? {},
            })
          );
          const lastVisitedPath = sessionStorage.getItem(
            localStorageKeys.last_visited_path
          );
          if (lastVisitedPath) {
            navigate(lastVisitedPath);
          }
        } catch (error) {
          dispatch(setLoader(false));
          sessionStorage.clear();
        }
      } else {
        dispatch(setLoader(false));
        sessionStorage.clear();
      }
    };
    handleRehydration();
  }, []);

  const columns = useMemo(
    () => [
      // {
      //   headerName: 'Actions',
      //   field: 'edit', // AG Grid still needs a field, even if cellRenderer handles it
      //   cellRenderer: EditAction, // Your custom component
      //   cellClass: 'cell-center',
      // },
      {
        headerName: "Name",
        field: "commodityName",
        filter: true,
      },
      {
        headerName: "Alias",
        field: "commodityAlia",
        filter: true,
      },
      {
        headerName: "Type",
        field: "commodityType",
        filter: true,
        valueFormatter: (params) => {
          switch (params.value) {
            case "GD":
              return "Inputs";
            case "SR":
              return "Input Services";
            case "CS":
              return "Capital Services";
            case "CG":
              return "Capital Goods";
            default:
              return params.value;
          }
        },
      },
      {
        headerName: "Hsn",
        field: "hsnCode",
        filter: true,
        cellClass: "ag-right-aligned-cell",
        headerClass: "ag-right-aligned-cell",
      },
      {
        headerName: "Cgst (%)",
        field: "cgstPercentage",

        cellClass: "cell-right",
      },
      {
        headerName: "Sgst (%)",
        field: "sgstPercentage",
        cellClass: "cell-right",
      },
      {
        headerName: "Deactivate Date",
        field: "dactiveDate",
        hide: true,
        filter: "agDateColumnFilter",
        type: "date",
      },
      {
        headerName: "Created By",
        field: "createBy",
        filter: true,
      },
      {
        headerName: "Created Date",
        field: "createDate",
        filter: "agDateColumnFilter",
        type: "date",
      },
      {
        headerName: "Modified By",
        field: "modifyBy",
        filter: true,
      },
      {
        headerName: "Modified Date",
        field: "modifyDate",
        filter: "agDateColumnFilter",
        type: "date",
      },
    ],
    []
  );

  return (
    <ThemeCustomization>
      {isLoggedIn ? <AppRoutes /> : <AuthRoutes />}
      {/* <GateEntryFilters /> */}
      {/* <AgGrid data={rowData} columns={columns} /> */}
      {/* <ProductFilters/> */}
      {/* <TreeView/> */}
{/* <CreateOrEditInward/> */}
      {showLoader && <Loader />}
      <Toast />
    </ThemeCustomization>
  );
}

export default App;
