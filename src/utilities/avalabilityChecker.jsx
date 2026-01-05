// import { useGetUserCboQuery } from "../services/authServices";
// import { useGetDivisionCboQuery } from "../services/masterServices/divisionServices";
// import {
//   useGetStoreCboQuery,
//   useGetUOMCboQuery,
//   useGetColorCboQuery,
//   useGetSizeCboQuery,
//   useGetDDBCboQuery,
//   useGetGstCmdtCboQuery,
//   useGetCmpGrpCboQuery,
//   useGetComponentCboQuery,
//   useGetPrdGrpCboQuery,
//   useGetProductCboQuery,
// } from "../services/masterServices/productInfo";
// import { useGetAccGrpQuery } from "../services/masterServices/accInfoServices";
// import { useGetAreaCboQuery } from "../services/masterServices/areaServices";
// import { useGetStateCboQuery } from "../services/masterServices/stateServices";
// import { useGetLocationCboQuery } from "../services/masterServices/locationServices";
// import { masterKeys } from "./constant";
// import useDebounce from "./useDebounce";

// const useAvailabilityChecker = ({
//   master = "",
//   mode = "",
//   name = "",
//   editModeName = "",
// }) => {
//   const dn = useDebounce(name);
//   const isSkip = (k) => master !== k || dn === editModeName;
//   const {
//     data: user,
//     isLoading: userIsLoading,
//     isSuccess: userSuccess,
//   } = useGetUserCboQuery(
//     { UserName: !isSkip(masterKeys.USER) ? dn : "" },
//     { skip: isSkip(masterKeys.USER) }
//   );
//   const {
//     data: division,
//     isLoading: divisionIsLoading,
//     isSuccess: divisionSuccess,
//   } = useGetDivisionCboQuery(
//     { DivisionName: !isSkip(masterKeys.DIVISION) ? dn : "" },
//     { skip: isSkip(masterKeys.DIVISION) }
//   );
//   const {
//     data: area,
//     isLoading: areaIsLoading,
//     isSuccess: areaSuccess,
//   } = useGetAreaCboQuery(
//     { areaName: !isSkip(masterKeys.AREA) ? dn : "" },
//     { skip: isSkip(masterKeys.AREA) }
//   );
//   const {
//     data: state,
//     isLoading: stateIsLoading,
//     isSuccess: stateSuccess,
//   } = useGetStateCboQuery(
//     {
//       stateName: !isSkip(masterKeys.STATE) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.STATE) }
//   );
//   const {
//     data: loc,
//     isLoading: locIsLoading,
//     isSuccess: locSuccess,
//   } = useGetLocationCboQuery(
//     {
//       LocationName: !isSkip(masterKeys.LOCATION) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.LOCATION) }
//   );
//   const {
//     data: store,
//     isLoading: storeIsLoading,
//     isSuccess: storeSuccess,
//   } = useGetStoreCboQuery(
//     {
//       StoreName: !isSkip(masterKeys.STORE) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.STORE) }
//   );
//   const {
//     data: uom,
//     isLoading: uomIsLoading,
//     isSuccess: uomSuccess,
//   } = useGetUOMCboQuery(
//     {
//       uomName: !isSkip(masterKeys.UOM) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.UOM) }
//   );
//   const {
//     data: color,
//     isLoading: colorIsLoading,
//     isSuccess: colorSuccess,
//   } = useGetColorCboQuery(
//     {
//       ColourName: !isSkip(masterKeys.COLOR) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.COLOR) }
//   );
//   const {
//     data: size,
//     isLoading: sizeIsLoading,
//     isSuccess: sizeSuccess,
//   } = useGetSizeCboQuery(
//     {
//       SizeName: !isSkip(masterKeys.SIZE) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.SIZE) }
//   );
//   const {
//     data: ddb,
//     isLoading: ddbIsLoading,
//     isSuccess: ddbSuccess,
//   } = useGetDDBCboQuery(
//     {
//       DdbName: !isSkip(masterKeys.DDB) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.DDB) }
//   );
//   const {
//     data: cmpGrp,
//     isLoading: cmpGrpIsLoading,
//     isSuccess: cmpGrpSuccess,
//   } = useGetCmpGrpCboQuery(
//     {
//       groupName: !isSkip(masterKeys.CMP_GRP) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.CMP_GRP) }
//   );
//   const {
//     data: cmp,
//     isLoading: cmpIsLoading,
//     isSuccess: cmpSuccess,
//   } = useGetComponentCboQuery(
//     {
//       ComponentName: !isSkip(masterKeys.CMP) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.CMP) }
//   );
//   const {
//     data: grp,
//     isLoading: grpIsLoading,
//     isSuccess: grpSuccess,
//   } = useGetPrdGrpCboQuery(
//     {
//       GroupName: !isSkip(masterKeys.PRD_GRP) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.PRD_GRP) }
//   );
//   const {
//     data: prd,
//     isLoading: prdIsLoading,
//     isSuccess: prdSuccess,
//   } = useGetProductCboQuery(
//     {
//       ProductName: !isSkip(masterKeys.PRD) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.PRD) }
//   );
//   const {
//     data: cmdt,
//     isLoading: cmdtIsLoading,
//     isSuccess: cmdtSuccess,
//   } = useGetGstCmdtCboQuery(
//     {
//       CommodityName: !isSkip(masterKeys.GST_CMDT) ? dn : "",
//     },
//     { skip: isSkip(masterKeys.GST_CMDT) }
//   );
//   const {
//     data: accgrp,
//     isLoading: accgrpIsLoading,
//     isSuccess: accgrpSuccess,
//   } = useGetAccGrpQuery(
//     {
//       GroupName: dn,
//     },
//     { skip: isSkip(masterKeys.ACC_GRP) }
//   );

//   if (editModeName === dn) {
//     return { msg: "", status: true, isLoading: false };
//   }
//   const isLoading =
//     userIsLoading ||
//     divisionIsLoading ||
//     areaIsLoading ||
//     stateIsLoading ||
//     locIsLoading ||
//     storeIsLoading ||
//     uomIsLoading ||
//     colorIsLoading ||
//     sizeIsLoading ||
//     ddbIsLoading ||
//     cmpGrpIsLoading ||
//     cmpIsLoading ||
//     grpIsLoading ||
//     cmdtIsLoading ||
//     prdIsLoading ||
//     accgrpIsLoading;

//   let msg = isLoading ? "Checking Availability" : "";
//   let status = false;
//   if (master === masterKeys.USER && !!dn && userSuccess) {
//     const isAvl = user?.length === 0;
//     msg = isAvl ? "Username Available" : "Username Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.DIVISION && !!dn && divisionSuccess) {
//     const isAvl = division?.length === 0;
//     msg = isAvl ? "Division Name Available" : "Division Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.AREA && !!dn && areaSuccess) {
//     const isAvl = area?.length === 0;
//     msg = isAvl ? "Area Name Available" : "Area Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.STATE && !!dn && stateSuccess) {
//     const isAvl = state?.length === 0;
//     msg = isAvl ? "State Name Available" : "State Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.LOCATION && !!dn && locSuccess) {
//     const isAvl = loc?.length === 0;
//     msg = isAvl ? "Location Name Available" : "Location Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.STORE && !!dn && storeSuccess) {
//     const isAvl = store?.length === 0;
//     msg = isAvl ? "Store Name Available" : "Store Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.UOM && !!dn && uomSuccess) {
//     const isAvl = uom?.length === 0;
//     msg = isAvl ? "UOM Name Available" : "UOM Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.COLOR && !!dn && colorSuccess) {
//     const isAvl = color?.length === 0;
//     msg = isAvl ? "Color Name Available" : "Color Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.SIZE && !!dn && sizeSuccess) {
//     const isAvl = size?.length === 0;
//     msg = isAvl ? "Size Name Available" : "Size Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.DDB && !!dn && ddbSuccess) {
//     const isAvl = ddb?.length === 0;
//     msg = isAvl
//       ? "Dutydrawback Name Available"
//       : "Dutydrawback Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.CMP_GRP && !!dn && cmpGrpSuccess) {
//     const isAvl = cmpGrp?.length === 0;
//     msg = isAvl
//       ? "Component Group Name Available"
//       : "Component Group Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.CMP && !!dn && cmpSuccess) {
//     const isAvl = cmp?.length === 0;
//     msg = isAvl ? "Component Name Available" : "Component Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.PRD_GRP && !!dn && grpSuccess) {
//     const isAvl = grp?.length === 0;
//     msg = isAvl
//       ? "Product Group Name Available"
//       : "Product Group Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.PRD && !!dn && prdSuccess) {
//     const isAvl = prd?.length === 0;
//     msg = isAvl ? "Product Name Available" : "Product Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.GST_CMDT && !!dn && cmdtSuccess) {
//     const isAvl = cmdt?.length === 0;
//     msg = isAvl ? "Commodity Name Available" : "Commodity Name Not Available";
//     status = isAvl ? true : false;
//   } else if (master === masterKeys.ACC_GRP && !!dn && accgrpSuccess) {
//     const isAvl = accgrp?.length === 0;
//     msg = isAvl ? "Group Name Available" : "Group Name Not Available";
//     status = isAvl ? true : false;
//   }

//   return {
//     msg,
//     status,
//     isLoading,
//   };
// };

// export default useAvailabilityChecker;

import { useMemo } from "react";
import { useGetUserCboQuery } from "../services/authServices";
import { useGetDivisionCboQuery } from "../services/masterServices/divisionServices";
import {
  useGetStoreCboQuery,
  useGetUOMCboQuery,
  useGetColorCboQuery,
  useGetSizeCboQuery,
  useGetDDBCboQuery,
  useGetGstCmdtCboQuery,
  useGetCmpGrpCboQuery,
  useGetComponentCboQuery,
  useGetPrdGrpCboQuery,
  useGetProductCboQuery,
  useGetCurrencyCboQuery,
} from "../services/masterServices/productInfo";
import { useGetAccGrpQuery } from "../services/masterServices/accInfoServices";
import { useGetAreaCboQuery } from "../services/masterServices/areaServices";
import { useGetStateCboQuery } from "../services/masterServices/stateServices";
import { useGetLocationCboQuery } from "../services/masterServices/locationServices";
import { masterKeys } from "./constant";
import useDebounce from "./useDebounce";

/**
 * Generic master data availability checker hook
 */
const useAvailabilityChecker = ({ master = "", mode = "", name = "", editModeName = "" }) => {
  const debouncedName = useDebounce(name);

  const masterConfig = useMemo(
    () => ({
      [masterKeys.USER]: {
        hook: useGetUserCboQuery,
        param: "UserName",
        label: "Username",
      },
      [masterKeys.DIVISION]: {
        hook: useGetDivisionCboQuery,
        param: "DivisionName",
        label: "Division Name",
      },
      [masterKeys.AREA]: {
        hook: useGetAreaCboQuery,
        param: "areaName",
        label: "Area Name",
      },
      [masterKeys.STATE]: {
        hook: useGetStateCboQuery,
        param: "stateName",
        label: "State Name",
      },
      [masterKeys.LOCATION]: {
        hook: useGetLocationCboQuery,
        param: "LocationName",
        label: "Location Name",
      },
      [masterKeys.STORE]: {
        hook: useGetStoreCboQuery,
        param: "StoreName",
        label: "Store Name",
      },
      [masterKeys.UOM]: {
        hook: useGetUOMCboQuery,
        param: "uomName",
        label: "UOM Name",
      },
      [masterKeys.COLOR]: {
        hook: useGetColorCboQuery,
        param: "ColourName",
        label: "Color Name",
      },
      [masterKeys.SIZE]: {
        hook: useGetSizeCboQuery,
        param: "SizeName",
        label: "Size Name",
      },
      [masterKeys.DDB]: {
        hook: useGetDDBCboQuery,
        param: "DdbName",
        label: "Dutydrawback Name",
      },
      [masterKeys.CMP_GRP]: {
        hook: useGetCmpGrpCboQuery,
        param: "groupName",
        label: "Component Group Name",
      },
      [masterKeys.CMP]: {
        hook: useGetComponentCboQuery,
        param: "ComponentName",
        label: "Component Name",
      },
      [masterKeys.PRD_GRP]: {
        hook: useGetPrdGrpCboQuery,
        param: "GroupName",
        label: "Product Group Name",
      },
      [masterKeys.PRD]: {
        hook: useGetProductCboQuery,
        param: "ProductName",
        label: "Product Name",
      },
      [masterKeys.GST_CMDT]: {
        hook: useGetGstCmdtCboQuery,
        param: "CommodityName",
        label: "Commodity Name",
      },
      [masterKeys.ACC_GRP]: {
        hook: useGetAccGrpQuery,
        param: "GroupName",
        label: "Group Name",
      },
      [masterKeys.CUR]: {
        hook: useGetCurrencyCboQuery,
        param: "currencyName",
        label: "Currency Name",
      },
    }),
    []
  );

  const config = masterConfig[master];

  // If no valid master key found, just return defaults
  if (!config) {
    return { msg: "", status: false, isLoading: false };
  }

  const shouldSkip = master !== master || debouncedName === editModeName;
  const queryHook = config.hook;

  // Run query dynamically
  const { data = [], isLoading, isSuccess } = queryHook(
    { DeactiveType: "AL",[config.param]: !shouldSkip ? debouncedName : "" },
    { skip: shouldSkip }
  );

  // If editing same name, always available
  if (editModeName === debouncedName) {
    return { msg: "", status: true, isLoading: false };
  }

  // Determine message & status
  let msg = "Checking Availability...";
  let status = false;

  if (!isLoading && isSuccess) {
    const available = data?.length === 0;
    msg = `${config.label} ${available ? "Available" : "Not Available"}`;
    status = available;
  }

  return { msg, status, isLoading };
};

export default useAvailabilityChecker;
