// import React, { use, useState } from "react";
// import {
//   Stack,
//   Table,
//   TableHead,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableRow,
//   useMediaQuery,
//   Box,
// } from "@mui/material";
// import { MainCard, AutoComplete, Btn, Input } from "@/common";
// import ProductInfoApi, {
//   useGetLineItemsCboQuery,
// } from "@/services/masterServices/productInfo";
// import { useDispatch, useSelector } from "react-redux";
// import { setLoader, showToast } from "@/redux/slices/commonSlice";

// const initialState = {
//   itemId: null,
//   openingData: [],
// };

// const ProductOpening = () => {
//   const dispatch = useDispatch();
//   const isCol = useMediaQuery("(max-width:469px)");
//   const { fin_year } = useSelector((state) => state.auth);
//   const { data } = useGetLineItemsCboQuery();
//   const [state, setState] = useState(initialState);

//   console.log(fin_year);
//   const handleGetDtl = async () => {
//     dispatch(setLoader(true));
//     try {
//       const res = await dispatch(
//         ProductInfoApi.endpoints.getPrdOpByItemId.initiate({
//           id: state.itemId,
//           fin_year,
//         })
//       ).unwrap();
//       setState({ ...state, openingData: res ?? [] });
//     } catch (error) {
//       dispatch(
//         showToast({
//           message:
//             error?.data?.message ?? error?.message ?? "Something Went Wrong",
//           alert: { variant: "filled", color: "error" },
//         })
//       );
//     } finally {
//       dispatch(setLoader(false));
//     }
//   };

//   const handleChangeData = ( key, val,id) => {
//     setState((prev) => ({
//       ...prev,
//       openingData: prev.openingData.map((r) => {
//         if (r.entryId !== id) return r;

//         const updated = { ...r, [key]: val };
//         const qty =
//           key === "openingQuantity"
//             ? parseFloat(val) || 0
//             : parseFloat(r.openingQuantity) || 0;
//         const rate =
//           key === "openingRate"
//             ? parseFloat(val) || 0
//             : parseFloat(r.openingRate) || 0;

//         if (key === "openingQuantity" || key === "openingRate") {
//           updated.openingAmount = qty * rate;
//         }

//         return updated;
//       }),
//     }));
//   };

//   return (
//     <Box
//       sx={{
//         minHeight: "75vh", // full screen height
//         display: "flex",
//         alignItems: "center", // vertical center
//         justifyContent: "center", // horizontal center
//       }}
//     >
//       <MainCard sx={{ width: { xs: "100%", sm: "85%", md: "70%" } }}>
//         <Stack
//           spacing={2}
//           direction={isCol ? "column" : "row"}
//           justifyContent="space-between"
//           width={{ xs: "100%", sm: "80%", md: "50%" }}
//         >
//           <AutoComplete
//             label="Select Product"
//             idKey="itemId"
//             labelKey="itemName"
//             data={data}
//             value={state.itemId}
//             onChange={(e) => setState({ ...state, itemId: e })}
//           />
//           <Btn
//             title="Get Opening"
//             onClick={handleGetDtl}
//             color="info"
//             sx={{
//               width: { xs: "50%", sm: "40%", md: "20%" },
//               whiteSpace: "nowrap",
//             }}
//           />
//         </Stack>
//         {state.openingData.length > 0 && (
//           <>
//             <TableContainer sx={{ mt: 5 }}>
//               <Table>
//                 <TableHead>
//                   <TableRow>
//                     <TableCell>Division</TableCell>
//                     <TableCell sx={{ minWidth: 150 }}>Store</TableCell>
//                     <TableCell sx={{ minWidth: 150 }}>Op. Qty./Uom</TableCell>
//                     <TableCell sx={{ minWidth: 150 }}>
//                       Op. Qty.(S)/Uom(S)
//                     </TableCell>
//                     <TableCell sx={{ minWidth: 150 }}>Rate</TableCell>
//                     <TableCell sx={{ minWidth: 150 }}>Amount</TableCell>
//                   </TableRow>
//                 </TableHead>
//                 <TableBody>
//                   {state.openingData.map((op) => (
//                     <TableRow key={op.entryId}>
//                       <TableCell>{op.divisionName}</TableCell>
//                       <TableCell sx={{ minWidth: 150 }}>
//                         {op.storeName}
//                       </TableCell>
//                       <TableCell sx={{ minWidth: 150 }}>
//                         <Input
//                           label="Opening Qty"
//                           value={op.openingQuantity}
//                           onChange={(e) =>
//                             handleChangeData(
//                               "openingQuantity",
//                               e.target.value,
//                               op.entryId
//                             )
//                           }
//                           endAdornment={`/ ${op.uomSymbolMain}`}
//                         />
//                       </TableCell>
//                       <TableCell sx={{ minWidth: 150 }}>
//                         <Input
//                           label="Opening Qty (S)"
//                           readOnly
//                           value={op.openingQuantitySub}
//                           onChange={(e) =>
//                             handleChangeData(
//                               "openingQuantitySub",
//                               e.target.value,
//                               op.entryId
//                             )
//                           }
//                           endAdornment={`/ ${op.uomSymbolSub}`}
//                         />
//                       </TableCell>
//                       <TableCell sx={{ minWidth: 150 }}>
//                         <Input
//                           label="Rate"
//                           value={op.openingRate}
//                           onChange={(e) =>
//                             handleChangeData(
//                               "openingRate",
//                               e.target.value,
//                               op.entryId
//                             )
//                           }
//                         />
//                       </TableCell>
//                       <TableCell sx={{ minWidth: 150 }}>
//                         <Input
//                           label="Amount"
//                           readOnly
//                           value={op.openingAmount}
//                           onChange={(e) =>
//                             handleChangeData(
//                               "openingAmount",
//                               e.target.value,
//                               op.entryId
//                             )
//                           }
//                         />
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </TableContainer>
//             <Box display="flex" justifyContent="flex-end" mt={1.5}>
//               <Btn title="Update" fullWidth={false} />
//             </Box>
//           </>
//         )}
//       </MainCard>
//     </Box>
//   );
// };

// export default ProductOpening;

import React, { useState, useCallback } from "react";
import {
  Stack,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  useMediaQuery,
  Box,
} from "@mui/material";
import { MainCard, AutoComplete, Btn, Input } from "@/common";
import ProductInfoApi, {
  useGetLineItemsCboQuery,
  useUpdateProductOpeningMutation,
} from "@/services/masterServices/productInfo";
import { useDispatch, useSelector } from "react-redux";
import { setLoader, showToast } from "@/redux/slices/commonSlice";

// initial state
const initialState = {
  itemId: null,
  openingData: [],
};

// Memoized row component
const OpeningRow = React.memo(({ row, handleChange }) => (
  <TableRow key={row.entryId}>
    <TableCell>{row.divisionName}</TableCell>
    <TableCell sx={{ minWidth: 150 }}>{row.storeName}</TableCell>
    <TableCell sx={{ minWidth: 150 }}>
      <Input
        label="Opening Qty"
        value={row.openingQuantity}
        type="amt"
        noOfDec={row?.noOfDecimalMain ?? 2}
        onChange={(e) =>
          handleChange(row.entryId, "openingQuantity", e.target.value)
        }
        endAdornment={`/ ${row.uomSymbolMain}`}
      />
    </TableCell>
    <TableCell sx={{ minWidth: 150 }}>
      <Input
        label="Opening Qty (S)"
        value={row.openingQuantitySub}
        type="amt"
        noOfDec={row?.noOfDecimalSub ?? 2}
        onChange={(e) =>
          handleChange(row.entryId, "openingQuantitySub", e.target.value)
        }
        endAdornment={`/ ${row.uomSymbolSub}`}
      />
    </TableCell>
    <TableCell sx={{ minWidth: 150 }}>
      <Input
        label="Rate"
        type="amt"
        value={row.openingRate}
        onChange={(e) =>
          handleChange(row.entryId, "openingRate", e.target.value)
        }
      />
    </TableCell>
    <TableCell sx={{ minWidth: 150 }}>
      <Input
        label="Amount"
        type="amt"
        value={row.openingAmount}
        // readOnly
        onChange={(e) =>
          handleChange(row.entryId, "openingAmount", e.target.value)
        }
      />
    </TableCell>
  </TableRow>
));

const ProductOpening = () => {
  const dispatch = useDispatch();
  const [updOpening] = useUpdateProductOpeningMutation();
  const isCol = useMediaQuery("(max-width:469px)");
  const { fin_year } = useSelector((state) => state.auth);
  const { data } = useGetLineItemsCboQuery();
  const [state, setState] = useState(initialState);

  // fetch opening data
  const handleGetDtl = async () => {
    dispatch(setLoader(true));
    try {
      const res = await dispatch(
        ProductInfoApi.endpoints.getPrdOpByItemId.initiate({
          id: state.itemId,
          fin_year,
        })
      ).unwrap();
      setState((prev) => ({ ...prev, openingData: res ?? [] }));
    } catch (err) {
      dispatch(
        showToast({
          message: err?.data?.message ?? err?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } finally {
      dispatch(setLoader(false));
    }
  };

  // generic row change handler
  // generic row change handler
  const handleChange = useCallback((id, key, val) => {
    setState((prev) => ({
      ...prev,
      openingData: prev.openingData.map((r) => {
        if (r.entryId !== id) return r;
        const updated = { ...r, [key]: val };

        let qty = parseFloat(r.openingQuantity) || 0;
        let rate = parseFloat(r.openingRate) || 0;
        let amt = parseFloat(r.openingAmount) || 0;

        if (key === "openingQuantity") qty = parseFloat(val) || 0;
        if (key === "openingRate") rate = parseFloat(val) || 0;
        if (key === "openingAmount") amt = parseFloat(val) || 0;

        // Calculate dependent fields
        if (key === "openingQuantity" || key === "openingRate") {
          if (key === "openingQuantity") {
            updated.openingQuantitySub = (
              (parseFloat(r.psRelationSub) / parseFloat(r.psRelationMain)) *
              qty
            ).toFixed(r.noOfDecimalSub);
          }
          updated.openingAmount = (qty * rate).toFixed(2);
        } else if (key === "openingAmount" && qty > 0) {
          updated.openingRate = (amt / qty).toFixed(2);
        }

        return updated;
      }),
    }));
  }, []);

  const hanldeUpdate = async () => {
    dispatch(setLoader(true));
    try {
      const res = await updOpening({
        productOpeningJson: state.openingData,
      }).unwrap();
      dispatch(
        showToast({
          message: "Opening is updated !!",
        })
      );
      setState({
        ...state,
        openingData:[],
        itemId:null
      })
     } catch (err) {
      dispatch(
        showToast({
          message: err?.data?.message ?? err?.message ?? "Something Went Wrong",
          alert: { variant: "filled", color: "error" },
        })
      );
    } finally {
      dispatch(setLoader(false));
    }
  };

  return (
    <Box
      sx={{
        minHeight: "75vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <MainCard sx={{ width: { xs: "100%", sm: "85%", md: "75%" } }}>
        <Stack
          spacing={2}
          direction={isCol ? "column" : "row"}
          justifyContent="space-between"
          width={{ xs: "100%", md: "70%" }}
        >
          <AutoComplete
            label="Select Product"
            idKey="itemId"
            labelKey="itemName"
            data={data}
            value={state.itemId}
            onChange={(e) => setState((prev) => ({ ...prev, itemId: e }))}
          />
          <Btn
            title="Get Opening"
            onClick={handleGetDtl}
            color="info"
            sx={{
              width: { xs: "50%", md: "30%" },
              whiteSpace: "nowrap",
            }}
          />
        </Stack>

        {state.openingData.length > 0 && (
          <>
            <TableContainer sx={{ mt: 5 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Division</TableCell>
                    <TableCell sx={{ minWidth: 150 }}>Store</TableCell>
                    <TableCell sx={{ minWidth: 150 }}>Op. Qty./Uom</TableCell>
                    <TableCell sx={{ minWidth: 150 }}>
                      Op. Qty.(S)/Uom(S)
                    </TableCell>
                    <TableCell sx={{ minWidth: 150 }}>Rate</TableCell>
                    <TableCell sx={{ minWidth: 150 }}>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {state.openingData.map((op) => (
                    <OpeningRow
                      key={op.entryId}
                      row={op}
                      handleChange={handleChange}
                    />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Box display="flex" justifyContent="flex-end" mt={1.5}>
              <Btn title="Update" fullWidth={false} onClick={hanldeUpdate} />
            </Box>
          </>
        )}
      </MainCard>
    </Box>
  );
};

export default ProductOpening;
