// import React, { useEffect, useState, useCallback } from "react";
// import {
//   Box,
//   Typography,
//   Checkbox,
//   IconButton,
//   Paper,
//   Grid,
//   List,
//   ListItem,
//   Collapse,
// } from "@mui/material";
// import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import ChevronRightIcon from "@mui/icons-material/ChevronRight";
// import StoreIcon from "@mui/icons-material/Store";
// import BusinessIcon from "@mui/icons-material/Business";
// import CheckIcon from "@mui/icons-material/Check";
// import RemoveIcon from "@mui/icons-material/Remove";
// import { useDispatch } from "react-redux";
// import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";
// import { ProductInfoApi } from "@/services";
// import store from "@/redux/store";

// // --- Checkbox Icons ---
// const checkedIconSx = {
//   width: 20,
//   height: 20,
//   borderRadius: "4px",
//   color: "indigo.600",
//   backgroundColor: "primary.50",
//   border: "1px solid",
//   borderColor: "indigo.600",
// };
// const CheckedIcon = () => (
//   <Box sx={checkedIconSx}>
//     <CheckIcon sx={{ fontSize: 16 }} />
//   </Box>
// );
// const IndeterminateIcon = () => (
//   <Box sx={checkedIconSx}>
//     <RemoveIcon sx={{ fontSize: 16 }} />
//   </Box>
// );
// const UncheckedIcon = () => (
//   <Box
//     sx={{
//       width: 20,
//       height: 20,
//       border: "1px solid",
//       borderColor: "grey.400",
//       borderRadius: "4px",
//       backgroundColor: "white",
//     }}
//   />
// );

// function buildStoresMap(div, res) {
//   const storesByDivision = {};
//   const allStores = new Set();

//   res.forEach((storeList, i) => {
//     const divisionId = div[i].id;
//     storesByDivision[divisionId] = storeList || [];
//     storeList?.forEach((s) => allStores.add(s.storeId));
//   });

//   return { storesByDivision, allStores };
// }
// // --- Tree Label ---
// const TreeLabel = ({ id, name, type, selectedStores, onToggle }) => {
//   const isStore = type === "store";
//   const childrenIds = isStore ? [] : type.childrenIds || [];

//   const [checked, indeterminate] = (() => {
//     if (isStore) return [selectedStores.has(id), false];
//     const checkedCount = childrenIds.filter((c) =>
//       selectedStores.has(c)
//     ).length;
//     return [
//       checkedCount === childrenIds.length && childrenIds.length > 0,
//       checkedCount > 0 && checkedCount < childrenIds.length,
//     ];
//   })();

//   return (
//     <Box sx={{ display: "flex", alignItems: "center", py: 0.2 }}>
//       <Checkbox
//         checked={checked}
//         indeterminate={indeterminate}
//         icon={<UncheckedIcon />}
//         checkedIcon={<CheckedIcon />}
//         indeterminateIcon={<IndeterminateIcon />}
//         size="small"
//         sx={{ p: 0.5 }}
//         onClick={(e) => {
//           e.stopPropagation();
//           onToggle(id, isStore ? "store" : "division");
//         }}
//       />
//       {isStore ? (
//         <StoreIcon sx={{ mr: 1, fontSize: 16, color: "grey.500" }} />
//       ) : (
//         <BusinessIcon sx={{ mr: 1, fontSize: 16, color: "indigo.500" }} />
//       )}
//       <Typography variant="body2">{name}</Typography>
//     </Box>
//   );
// };

// // --- Main Component ---
// const StoreMapping = ({ onSelectionChange, divisions = [], stores = [] }) => {
//   const dispatch = useDispatch();
//   const { data: div = [] } = useGetDivisionCboQuery();
//   const [storesByDivision, setStoresByDivision] = useState(stores);
//   const [expandedNodes, setExpandedNodes] = useState(new Set());
//   const [selectedStores, setSelectedStores] = useState(new Set());

//   // --- Fetch all stores and select all by default ---
//   useEffect(() => {
//     if (!div.length) return;

//     const fetchStores = async () => {
//       try {
//         const results = await Promise.all(
//           div.map((d) =>
//             dispatch(
//               ProductInfoApi.endpoints.getStoreCbo.initiate({
//                 divisionId: d.id,
//               })
//             ).unwrap()
//           )
//         );

//         // const map = {};
//         // const allStores = new Set();
//         // results.forEach((stores, i) => {
//         //   map[div[i].id] = stores || [];
//         //   stores?.forEach((s) => allStores.add(s.storeId));
//         // });
//         if (stores.length === 0 && divisions.length === 0) {
//           const { allStores, storesByDivision } = buildStoresMap(div, results);
//           setStoresByDivision(storesByDivision);
//           setSelectedStores(allStores);
//           notifyParent(allStores, storesByDivision);
//         }
//         setExpandedNodes(new Set(div.map((d) => d.id)));
//       } catch (err) {
//         console.error(err);
//       }
//     };
//     fetchStores();
//   }, [div]);

//   // --- Notify parent ---
//   const notifyParent = useCallback(
//     (storesSet, storesMap) => {
//       if (!onSelectionChange) return;
//       const storesArray = [];
//       const divisionsSet = new Set();

//       Object.entries(storesMap).forEach(([divisionId, stores]) => {
//         stores.forEach((s) => {
//           if (storesSet.has(s.storeId)) {
//             storesArray.push({ storeId: s.storeId, divisionId });
//             divisionsSet.add(divisionId);
//           }
//         });
//       });

//       onSelectionChange({
//         stores: storesArray,
//         divisions: Array.from(divisionsSet),
//       });
//     },
//     [onSelectionChange]
//   );

//   // --- Toggle selection ---
//   const handleToggleCheck = useCallback(
//     (id, type) => {
//       const newSelectedStores = new Set(selectedStores);
//       if (type === "store") {
//         if (newSelectedStores.has(id)) newSelectedStores.delete(id);
//         else newSelectedStores.add(id);
//       } else if (type === "division") {
//         const childrenIds = storesByDivision[id]?.map((s) => s.storeId) || [];
//         const allSelected = childrenIds.every((cid) =>
//           newSelectedStores.has(cid)
//         );
//         childrenIds.forEach((cid) =>
//           allSelected
//             ? newSelectedStores.delete(cid)
//             : newSelectedStores.add(cid)
//         );
//       }
//       setSelectedStores(newSelectedStores);
//       notifyParent(newSelectedStores, storesByDivision);
//     },
//     [selectedStores, storesByDivision]
//   );

//   // --- Toggle expand/collapse ---
//   const handleToggleExpand = useCallback((divisionId) => {
//     setExpandedNodes((prev) => {
//       const next = new Set(prev);
//       next.has(divisionId) ? next.delete(divisionId) : next.add(divisionId);
//       return next;
//     });
//   }, []);

//   const getStoreName = (storeId) => {
//     for (const stores of Object.values(storesByDivision)) {
//       const store = stores.find((s) => s.storeId === storeId);
//       if (store) return store.storeName;
//     }
//     return storeId;
//   };

//   return (
//     <Grid container spacing={4}>
//       {/* Tree */}
//       <Grid xs={12} md={7}>
//         <Box
//           sx={{
//             border: "1px solid",
//             borderColor: "grey.200",
//             borderRadius: 2,
//             p: 2,
//             height: 400,
//             overflowY: "auto",
//             bgcolor: "white",
//           }}
//         >
//           <List>
//             {div.map((division) => {
//               const storesForDiv = storesByDivision[division.id] || [];
//               return (
//                 <Box key={division.id}>
//                   <ListItem
//                     disablePadding
//                     onClick={() => handleToggleExpand(division.id)}
//                     sx={{
//                       borderRadius: 1,
//                       cursor: "pointer",
//                       "&:hover": { bgcolor: "grey.100" },
//                     }}
//                   >
//                     <IconButton
//                       size="small"
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         handleToggleExpand(division.id);
//                       }}
//                       sx={{ p: 0.5, mr: 1, color: "indigo.500" }}
//                     >
//                       {expandedNodes.has(division.id) ? (
//                         <ExpandMoreIcon sx={{ fontSize: 18 }} />
//                       ) : (
//                         <ChevronRightIcon sx={{ fontSize: 18 }} />
//                       )}
//                     </IconButton>
//                     <TreeLabel
//                       id={division.id}
//                       name={division.name}
//                       type={{
//                         type: "division",
//                         childrenIds: storesForDiv.map((s) => s.storeId),
//                       }}
//                       selectedStores={selectedStores}
//                       onToggle={handleToggleCheck}
//                     />
//                   </ListItem>
//                   <Collapse
//                     in={expandedNodes.has(division.id)}
//                     timeout="auto"
//                     unmountOnExit
//                   >
//                     <List sx={{ pl: 7 }}>
//                       {storesForDiv.length ? (
//                         storesForDiv.map((store) => (
//                           <ListItem key={store.storeId} disablePadding>
//                             <Box
//                               onClick={() =>
//                                 handleToggleCheck(store.storeId, "store")
//                               }
//                             >
//                               <TreeLabel
//                                 id={store.storeId}
//                                 name={store.storeName}
//                                 type="store"
//                                 selectedStores={selectedStores}
//                                 onToggle={handleToggleCheck}
//                               />
//                             </Box>
//                           </ListItem>
//                         ))
//                       ) : (
//                         <ListItem disablePadding>
//                           <Typography
//                             variant="body2"
//                             sx={{
//                               pl: 3,
//                               color: "grey.500",
//                               fontStyle: "italic",
//                             }}
//                           >
//                             No stores available
//                           </Typography>
//                         </ListItem>
//                       )}
//                     </List>
//                   </Collapse>
//                 </Box>
//               );
//             })}
//           </List>
//         </Box>
//       </Grid>

//       {/* Selection Summary */}
//       <Grid xs={12} md={5}>
//         <Paper
//           sx={{
//             p: 3,
//             bgcolor: "indigo.50",
//             borderRadius: 2,
//             height: "100%",
//             display: "flex",
//             flexDirection: "column",
//             justifyContent: "space-between",
//           }}
//         >
//           <Box>
//             <Typography
//               variant="h6"
//               sx={{ color: "indigo.800", fontWeight: "medium", mb: 2 }}
//             >
//               Selection Summary
//             </Typography>
//             <Box
//               sx={{
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "space-between",
//                 p: 1.5,
//                 bgcolor: "white",
//                 borderRadius: 1,
//                 boxShadow: 1,
//                 mb: 2,
//               }}
//             >
//               <Typography sx={{ color: "grey.700", fontWeight: "medium" }}>
//                 Total Stores Selected:
//               </Typography>
//               <Typography
//                 variant="h5"
//                 sx={{ fontWeight: "extrabold", color: "indigo.600" }}
//               >
//                 {selectedStores.size}
//               </Typography>
//             </Box>
//             <Typography
//               variant="subtitle2"
//               sx={{ color: "indigo.700", fontWeight: "medium", mb: 1 }}
//             >
//               Selected Store IDs:
//             </Typography>
//             <Box
//               sx={{
//                 height: 256,
//                 overflowY: "auto",
//                 border: "1px solid",
//                 borderColor: "indigo.200",
//                 p: 1.5,
//                 borderRadius: 1,
//                 bgcolor: "white",
//               }}
//             >
//               {selectedStores.size ? (
//                 Array.from(selectedStores)
//                   .sort()
//                   .map((id) => (
//                     <Box
//                       key={id}
//                       sx={{
//                         display: "flex",
//                         alignItems: "center",
//                         fontSize: "0.875rem",
//                         color: "grey.800",
//                         py: 0.5,
//                       }}
//                     >
//                       <StoreIcon
//                         sx={{ fontSize: 14, mr: 1, color: "success.main" }}
//                       />
//                       {getStoreName(id)}
//                     </Box>
//                   ))
//               ) : (
//                 <Typography
//                   sx={{
//                     color: "grey.500",
//                     fontStyle: "italic",
//                     fontSize: "0.875rem",
//                   }}
//                 >
//                   No stores are currently selected.
//                 </Typography>
//               )}
//             </Box>
//           </Box>
//         </Paper>
//       </Grid>
//     </Grid>
//   );
// };

// export default React.memo(StoreMapping);

import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from "react";
import {
  Box,
  Typography,
  Checkbox,
  IconButton,
  Paper,
  Grid,
  List,
  ListItem,
  Collapse,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import StoreIcon from "@mui/icons-material/Store";
import BusinessIcon from "@mui/icons-material/Business";
import CheckIcon from "@mui/icons-material/Check";
import RemoveIcon from "@mui/icons-material/Remove";
import { useDispatch } from "react-redux";
import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";
import { ProductInfoApi } from "@/services";
import store from "@/redux/store";

// --- Checkbox Icons ---
const checkedIconSx = {
  width: 20,
  height: 20,
  borderRadius: "4px",
  color: "indigo.600",
  backgroundColor: "primary.50",
  border: "1px solid",
  borderColor: "indigo.600",
};
const CheckedIcon = () => (
  <Box sx={checkedIconSx}>
    <CheckIcon sx={{ fontSize: 16 }} />
  </Box>
);
const IndeterminateIcon = () => (
  <Box sx={checkedIconSx}>
    <RemoveIcon sx={{ fontSize: 16 }} />
  </Box>
);
const UncheckedIcon = () => (
  <Box
    sx={{
      width: 20,
      height: 20,
      border: "1px solid",
      borderColor: "grey.400",
      borderRadius: "4px",
      backgroundColor: "white",
    }}
  />
);

// --- TreeLabel ---
const TreeLabel = ({
  id,
  name,
  isStore = false,
  childrenIds = [],
  selectedStores,
  onToggle,
}) => {
  const checkedCount = isStore
    ? selectedStores.has(id)
      ? 1
      : 0
    : childrenIds.filter((c) => selectedStores.has(c)).length;
  const checked = isStore
    ? selectedStores.has(id)
    : checkedCount === childrenIds.length && childrenIds.length > 0;
  const indeterminate =
    !isStore && checkedCount > 0 && checkedCount < childrenIds.length;

  return (
    <Box sx={{ display: "flex", alignItems: "center", py: 0.2 }}>
      <Checkbox
        checked={checked}
        indeterminate={indeterminate}
        icon={<UncheckedIcon />}
        checkedIcon={<CheckedIcon />}
        indeterminateIcon={<IndeterminateIcon />}
        size="small"
        sx={{ p: 0.5 }}
        onClick={(e) => {
          e.stopPropagation();
          onToggle(id, isStore ? "store" : "division");
        }}
      />
      {isStore ? (
        <StoreIcon sx={{ mr: 1, fontSize: 16, color: "grey.500" }} />
      ) : (
        <BusinessIcon sx={{ mr: 1, fontSize: 16, color: "indigo.500" }} />
      )}
      <Typography variant="body2">{name}</Typography>
    </Box>
  );
};

// --- Main Component ---
const StoreMapping = ({ onSelectionChange, stores = [], mode = "create" }) => {
  const dispatch = useDispatch();
  const { data: divisions = [] } = useGetDivisionCboQuery();

  const [allStores, setAllStores] = useState([]);
  const [expandedNodes, setExpandedNodes] = useState(new Set());
  const [selectedStores, setSelectedStores] = useState(new Set());

  const initialized = useRef(false);



  // Notify parent
  const notifyParent = useCallback(
    (storesSet, storesArrayOverride = null, divisionsSetOverride = null) => {
      if (!onSelectionChange) return;

      const storesArray =
        storesArrayOverride ??
        allStores
          .filter((s) => storesSet.has(s.storeId))
          .map((s) => ({ storeId: s.storeId, divisionId: s.divisionId }));

      const divisionsSet =
        divisionsSetOverride ??
        Array.from(new Set(storesArray.map((s) => s.divisionId)));

      console.log("triggers", { stores: storesArray, divisions: divisionsSet });
      onSelectionChange({ stores: storesArray, divisions: divisionsSet });
    },
    [allStores]
  );



// useEffect(() => {
//   if (!divisions.length || initialized.current) return;

//   const fetchStores = async () => {
//     try {
//       const promises = divisions.map((d) =>
//         dispatch(
//           ProductInfoApi.endpoints.getStoreCbo.initiate({ divisionId: d.id })
//         ).unwrap()
//       );
//       const results = await Promise.allSettled(promises);

//       const flattened = results.flatMap((r, i) => {
//         if (r.status === "fulfilled" && Array.isArray(r.value)) {
//           return r.value.map((s) => ({ ...s, divisionId: divisions[i].id }));
//         }
//         return [];
//       });

//       setAllStores(flattened);

//       let storesSet = new Set();

//       if (mode === "edit" && stores.length > 0) {
//         storesSet = new Set(stores.map((s) => s.storeId));
//         setSelectedStores(storesSet);
//         setExpandedNodes(
//           new Set(
//             flattened
//               .filter((s) => storesSet.has(s.storeId))
//               .map((s) => s.divisionId)
//           )
//         );
//       } else {
//         storesSet = new Set(flattened.map((s) => s.storeId));
//         setSelectedStores(storesSet);
//         setExpandedNodes(new Set(divisions.map((d) => d.id)));
//       }

//       const storesArray = flattened
//         .filter((s) => storesSet.has(s.storeId))
//         .map((s) => ({ storeId: s.storeId, divisionId: s.divisionId }));

//       const divisionsSet = Array.from(
//         new Set(storesArray.map((s) => s.divisionId))
//       );

//       // ✅ Only notify once
//       notifyParent(storesSet, storesArray, divisionsSet);

//       // ✅ Mark as initialized
//       initialized.current = true;
//     } catch (err) {
//       console.error("Failed to fetch stores:", err);
//     }
//   };

//   fetchStores();
// }, [divisions, mode, stores]);

useEffect(() => {
  console.log("mf",!divisions.length , initialized.current)
  if (!divisions.length ) return;

  const fetchStores = async () => {
    try {
      const promises = divisions.map((d) =>
        dispatch(
          ProductInfoApi.endpoints.getStoreCbo.initiate({ divisionId: d.id,DeactiveType:"NO" })
        ).unwrap()
      );
      const results = await Promise.allSettled(promises);

      const flattened = results.flatMap((r, i) => {
        if (r.status === "fulfilled" && Array.isArray(r.value)) {
          return r.value.map((s) => ({ ...s, divisionId: divisions[i].id }));
        }
        return [];
      });

      setAllStores(flattened);

      let storesSet = new Set();
      let expanded = new Set();

      if (mode === "edit" && stores.length > 0) {
        console.log("ed",stores)
        // ✅ Only select stores passed via prop
        storesSet = new Set(stores.map((s) => s.storeId));

        // ✅ Expand only divisions that have selected stores
        expanded = new Set(
          flattened
            .filter((s) => storesSet.has(s.storeId))
            .map((s) => s.divisionId)
        );
      } else {
        // Create mode: select all stores
        storesSet = new Set(flattened.map((s) => s.storeId));
        expanded = new Set(divisions.map((d) => d.id));
      }

      setSelectedStores(storesSet);
      setExpandedNodes(expanded);

      // Notify parent only with currently selected stores
      const storesArray = flattened
        .filter((s) => storesSet.has(s.storeId))
        .map((s) => ({ storeId: s.storeId, divisionId: s.divisionId }));
      const divisionsSet = Array.from(
        new Set(storesArray.map((s) => s.divisionId))
      );

      notifyParent(storesSet, storesArray, divisionsSet);

      initialized.current = true;
    } catch (err) {
      console.error("Failed to fetch stores:", err);
    }
  };

  fetchStores();
}, [divisions, mode, stores]);


  // Toggle selection
  const handleToggleCheck = useCallback(
    (id, type) => {
      setSelectedStores((prev) => {
        const next = new Set(prev);
        if (type === "store") {
          next.has(id) ? next.delete(id) : next.add(id);
        } else {
          const storesInDiv = allStores.filter((s) => s.divisionId === id);
          const allSelected = storesInDiv.every((s) => next.has(s.storeId));
          storesInDiv.forEach((s) =>
            allSelected ? next.delete(s.storeId) : next.add(s.storeId)
          );
        }
        notifyParent(next);
        return next;
      });
    },
    [allStores,]
  );

  const handleToggleExpand = useCallback((divisionId) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      next.has(divisionId) ? next.delete(divisionId) : next.add(divisionId);
      return next;
    });
  }, []);

  const getStoreName = useCallback(
    (storeId) => {
      const st = allStores.find((s) => s.storeId === storeId);
      return st?.storeName ?? storeId;
    },
    [allStores]
  );

  const storesByDivisionMemo = useMemo(() => {
    const map = new Map();
    allStores.forEach((s) => {
      const arr = map.get(s.divisionId) || [];
      arr.push(s);
      map.set(s.divisionId, arr);
    });
    return map;
  }, [allStores]);

  return (
    <Grid container spacing={4}>
      {/* Tree */}
      <Grid xs={12} md={7}>
        <Box
          sx={{
            border: "1px solid",
            borderColor: "grey.200",
            borderRadius: 2,
            p: 2,
            height: 400,
            overflowY: "auto",
            bgcolor: "white",
          }}
        >
          <List>
            {divisions.map((division) => {
              const storesForDiv = storesByDivisionMemo.get(division.id) || [];

              return (
                <Box key={division.id}>
                  <ListItem
                    disablePadding
                    onClick={() => handleToggleExpand(division.id)}
                    sx={{
                      borderRadius: 1,
                      cursor: "pointer",
                      "&:hover": { bgcolor: "grey.100" },
                    }}
                  >
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleExpand(division.id);
                      }}
                      sx={{ p: 0.5, mr: 1, color: "indigo.500" }}
                    >
                      {expandedNodes.has(division.id) ? (
                        <ExpandMoreIcon sx={{ fontSize: 18 }} />
                      ) : (
                        <ChevronRightIcon sx={{ fontSize: 18 }} />
                      )}
                    </IconButton>

                    <TreeLabel
                      id={division.id}
                      name={division.name}
                      isStore={false}
                      childrenIds={storesForDiv.map((s) => s.storeId)}
                      selectedStores={selectedStores}
                      onToggle={handleToggleCheck}
                    />
                  </ListItem>

                  <Collapse
                    in={expandedNodes.has(division.id)}
                    timeout="auto"
                    unmountOnExit
                  >
                    <List sx={{ pl: 7 }}>
                      {storesForDiv.length ? (
                        storesForDiv.map((store) => (
                          <ListItem
                            key={`${division.id}__${store.storeId}`}
                            disablePadding
                          >
                            <Box
                              onClick={() =>
                                handleToggleCheck(store.storeId, "store")
                              }
                            >
                              <TreeLabel
                                id={store.storeId}
                                name={store.storeName}
                                isStore
                                selectedStores={selectedStores}
                                onToggle={handleToggleCheck}
                              />
                            </Box>
                          </ListItem>
                        ))
                      ) : (
                        <ListItem disablePadding>
                          <Typography
                            variant="body2"
                            sx={{
                              pl: 3,
                              color: "grey.500",
                              fontStyle: "italic",
                            }}
                          >
                            No stores available
                          </Typography>
                        </ListItem>
                      )}
                    </List>
                  </Collapse>
                </Box>
              );
            })}
          </List>
        </Box>
      </Grid>

      {/* Selection Summary */}
      <Grid xs={12} md={5}>
        <Paper
          sx={{
            p: 3,
            bgcolor: "indigo.50",
            borderRadius: 2,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{ color: "indigo.800", fontWeight: "medium", mb: 2 }}
            >
              Selection Summary
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                p: 1.5,
                bgcolor: "white",
                borderRadius: 1,
                boxShadow: 1,
                mb: 2,
              }}
            >
              <Typography sx={{ color: "grey.700", fontWeight: "medium" }}>
                Total Stores Selected:
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontWeight: "extrabold", color: "indigo.600" }}
              >
                {selectedStores.size}
              </Typography>
            </Box>
            <Typography
              variant="subtitle2"
              sx={{ color: "indigo.700", fontWeight: "medium", mb: 1 }}
            >
              Selected Store IDs:
            </Typography>
            <Box
              sx={{
                height: 256,
                overflowY: "auto",
                border: "1px solid",
                borderColor: "indigo.200",
                p: 1.5,
                borderRadius: 1,
                bgcolor: "white",
              }}
            >
              {selectedStores.size ? (
                Array.from(selectedStores)
                  .sort((a, b) => {
                    const na = Number(a);
                    const nb = Number(b);
                    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
                    return String(a).localeCompare(String(b));
                  })
                  .map((id) => (
                    <Box
                      key={id}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        fontSize: "0.875rem",
                        color: "grey.800",
                        py: 0.5,
                      }}
                    >
                      <StoreIcon
                        sx={{ fontSize: 14, mr: 1, color: "success.main" }}
                      />
                      {getStoreName(id)}
                    </Box>
                  ))
              ) : (
                <Typography
                  sx={{
                    color: "grey.500",
                    fontStyle: "italic",
                    fontSize: "0.875rem",
                  }}
                >
                  No stores are currently selected.
                </Typography>
              )}
            </Box>
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default React.memo(StoreMapping);
