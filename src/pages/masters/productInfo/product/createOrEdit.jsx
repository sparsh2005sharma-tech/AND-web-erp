import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import IconButton from "@mui/material/IconButton";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Tooltip from "@mui/material/Tooltip";
import Stack from "@mui/material/Stack";
import { ulid } from "ulid";
import {
  AddAPhoto,
  Close,
  ExpandMore as ExpandMoreIcon,
  Save as SaveIcon,
  DeleteOutlineOutlined,
} from "@mui/icons-material";
import { EditOutlined } from "@ant-design/icons";
import ProductInfoApi, {
  useGetPrdGrpCboQuery,
  useGetGstCmdtCboQuery,
  useGetUOMCboQuery,
  useGetComponentCboQuery,
  useGetColorCboQuery,
  useGetSizeCboQuery,
  useGetStoreCboQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useGetCmpByPrdIdQuery,
  useGetLineItemsByPrdIdQuery,
  useGetPrdBalByPrdIdQuery,
  useGetProductMasterDivByIdQuery,
} from "@/services/masterServices/productInfo";
import {
  AutoComplete,
  Btn,
  Input,
  MainCard,
  SimpleBarScroll,
  Title,
} from "@/common";
import {
  GlobalStyles,
  localStorageKeys,
  productClasses,
} from "@/utilities/constant";
import { setLoader, showToast } from "@/redux/slices/commonSlice";
import { createProductValidationSchema } from "@/utilities/validation";
import pathNames from "@/utilities/pathNames";
import { getObj, parseError, updateRsNo } from "@/utilities/utils";
import { useGetDivisionCboQuery } from "@/services/masterServices/divisionServices";
import { createDivisionArray } from "../../accountInfo/accHead/createOrEdit";
import StoreMapping from "./storeMapping";

const getArrLength = (arr) => (Array.isArray(arr) ? arr.length : 0);

const generateItemKey = (colorId, sizeId) => `${colorId}_${sizeId}`;
const joinWithDash = (...parts) => parts.filter(Boolean).join("-");

const getValidItemKeys = (items) =>
  new Set(items.map((i) => generateItemKey(i.colourId, i.sizeId)));

const isValidItem = (item, validColors, validSizes) =>
  (validColors.has(item.colourId) && validSizes.has(item.sizeId)) ||
  item.referenceExists;

const createDefaultItem = ({
  productName,
  color,
  size,
  groupPrefix,
  maxCode,
  productSuffix,
}) => ({
  fsNo: 1,
  itemId: 0,
  tempId: ulid(),
  colourId: color?.colourId ?? null,
  sizeId: size?.sizeId ?? null,
  itemName: `${productName ?? ""} ${color?.colourName ?? ""} ${
    size?.sizeName ?? ""
  }`,
  itemCode: joinWithDash(groupPrefix, maxCode, productSuffix),
});

const initialState = {
  productNo: 1,
  productName: "",
  productAlia: "",
  productSufix: "",
  productGroup: {},
  productNature: "",
  productClass: "",
  uomIdMain: {},
  uomIdSub: {},
  psRelationMain: "",
  psRelationSub: "",
  commodityId: "",
  minimumLevel: 0,
  maximumLevel: 0,
  masterRate: 0,
  productMRP: 0,
  productDescriptionEnglish: "",
  productDescriptionHindi: "",
  productRemark: "",
  consumableProduct: false,
  criticalProduct: false,
  itemMasterJson: [],
  productBalanceJson: [],
  productComponentJson: [],
  masterDivisionJson: [],
  divisions: [],
  colors: [],
  sizes: [],
  editing: false,
  editingCmp: null,
  newComponent: null,
  openvarinats: false,
  prdGrpFetch: false,
  cmdtFetch: false,
  uomFetch: false,
  cmpDataFetch: false,
  colorFetch: false,
  sizeFetch: false,
  storeFetch: false,
  fetchDiv: false,
  itemMasterExists: true,
  errors: {},
};

const CreateOrEditPrd = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode = "create", data: prdData = {} } =
    JSON.parse(sessionStorage.getItem(localStorageKeys.edit_mode)) || {};
  const isEdit = mode === "edit";
  const { div, fin_year } = useSelector((state) => state.auth);
  const tableRef = useRef(null);
  const [state, setState] = useState(initialState);
  const [selectedStores, setSelectedStores] = useState([]);
  const [images, setImages] = useState([]);
  const fileInputRef = React.useRef(null);

  const [expanded, setExpanded] = useState({
    panel1: true,
    panel2: false,
    panel3: false,
    panel4: false,
    panel5: false,
  });
  const [createPrd] = useCreateProductMutation();
  const [updatePrd] = useUpdateProductMutation();

  // -----------------------------
  // DROPDOWN QUERIES (lazy loaded)
  // -----------------------------
  const { data: prdGrp, isFetching: prdGrpFetch } = useGetPrdGrpCboQuery(
    {DeactiveType:"NO"},
    { skip: !isEdit && !state.prdGrpFetch }
  );
  const { data: cmdt, isFetching: cmdtFetch } = useGetGstCmdtCboQuery(
    {DeactiveType:"NO"},
    { skip: !isEdit && !state.cmdtFetch }
  );
  const { data: uom, isFetching: uomFetch } = useGetUOMCboQuery({DeactiveType:"NO"}, {
    skip: !isEdit && !state.uomFetch,
  });
  const { data: cmpData, isFetching: cmpDataFetch } = useGetComponentCboQuery(
    {DeactiveType:"NO"},
    { skip: !isEdit && !state.cmpDataFetch }
  );
  const { data: color, isFetching: colorFetch } = useGetColorCboQuery(
    {DeactiveType:"NO"},
    { skip: !isEdit && !state.colorFetch }
  );

  const { data: size, isFetching: sizeFetch } = useGetSizeCboQuery({DeactiveType:"NO"}, {
    skip: !isEdit && !state.sizeFetch,
  });

  // const { data: store, isFetching: storeFetch } = useGetStoreCboQuery(
  //   undefined,
  //   { skip: !isEdit && !state.storeFetch }
  // );
  // const { data: divCbo = [], isFetching: divFetching } = useGetDivisionCboQuery(
  //   undefined,
  //   { skip: !isEdit && !state.fetchDiv }
  // );

  useEffect(() => {
    if (!isEdit || !prdData?.productId) return;
    if (!color?.length || !size?.length || !prdGrp?.length) return;

    const fetchCriticalData = async () => {
      dispatch(setLoader(true));
      try {
        const [cmpRes, vrtRes, balRes, masterRes] = await Promise.allSettled([
          dispatch(
            ProductInfoApi.endpoints.getCmpByPrdId.initiate(prdData.productId)
          ).unwrap(),
          dispatch(
            ProductInfoApi.endpoints.getLineItemsByPrdId.initiate(
              prdData.productId
            )
          ).unwrap(),
          dispatch(
            ProductInfoApi.endpoints.getPrdBalByPrdId.initiate({
              id: prdData.productId,
              finYear: fin_year,
            })
          ).unwrap(),
          dispatch(
            ProductInfoApi.endpoints.getProductMasterDivById.initiate(
              prdData.productId
            )
          ).unwrap(),
        ]);

        const normalize = (data) => (Array.isArray(data) ? data : []);
        console.log("c", cmpRes, vrtRes, balRes, masterRes);
        const cmpDataNorm = normalize(cmpRes.value);
        const vrtDataNorm = normalize(vrtRes.value);
        const balDataNorm = normalize(balRes.value);
        const masterDataNorm = normalize(masterRes.value);

        const colorIds = new Set(vrtDataNorm.map((i) => i.colourId));
        const sizeIds = new Set(vrtDataNorm.map((i) => i.sizeId));

        setState((prev) => ({
          ...prev,
          productName: prdData.productName || "",
          productAlia: prdData.productAlia || "",
          productSufix: vrtDataNorm[0]?.itemSufix || "",
          productGroup:
            prdGrp?.find((g) => g.groupId === prdData?.productGroupId) || {},
          productClass: prdData.productClass || "",
          uomIdMain: { id: prdData.uomIdMain || "", name: prdData.uomNameMain },
          uomIdSub: { id: prdData.uomIdSub || "", name: prdData.uomNameSub },
          psRelationMain: prdData.psRelationMain || "",
          psRelationSub: prdData.psRelationSub || "",
          commodityId: prdData.commodityId || "",
          minimumLevel: prdData.minimumLevel || 0,
          maximumLevel: prdData.maximumLevel || 0,
          masterRate: prdData.masterRate || 0,
          productMRP: prdData.productMRP || 0,
          productDescriptionEnglish: prdData.productDescriptionEnglish || "",
          productDescriptionHindi: prdData.productDescriptionHindi || "",
          productRemark: prdData.productRemark || "",
          consumableProduct: prdData.consumableProduct || false,
          criticalProduct: prdData.criticalProduct || false,
          itemMasterJson: vrtDataNorm,
          productComponentJson: cmpDataNorm,
          productBalanceJson: balDataNorm,
          masterDivisionJson: masterDataNorm,
          divisions: masterDataNorm.map((d) => d.divisionId),
          colors: color?.filter((c) => colorIds.has(c.id)) || [],
          sizes: size?.filter((s) => sizeIds.has(s.sizeId)) || [],
        }));

        setSelectedStores([...new Set(balDataNorm.map((i) => i.storeId))]);
      } catch (err) {
        console.error("Error fetching product data:", err);
        dispatch(
          showToast({
            message: "Failed to fetch product data",
            alert: { color: "error" },
          })
        );
      } finally {
        dispatch(setLoader(false));
      }
    };

    fetchCriticalData();
  }, [isEdit, prdData?.productId, color, size, prdGrp]);

  // -----------------------------
  // GENERATE VARIANTS WHEN DATA READY
  // -----------------------------
  // useEffect(() => {
  //   if (!state.productName || !state.colors.length || !state.sizes.length)
  //     return;

  //   const generateVariants = () => {
  //     const filteredOld = state.itemMasterJson.filter((item) =>
  //       isValidItem(
  //         item,
  //         new Set(state.colors.map((c) => c.id)),
  //         new Set(state.sizes.map((s) => s.sizeId))
  //       )
  //     );
  //     const existingKeys = getValidItemKeys(filteredOld);
  //     let fsNo = filteredOld.length + 1;
  //     let codeCounter = Number(state.productGroup?.maximumProductCode) || 1;
  //     let newVariants = [];
  //     let firstRowFilled = false;

  //     for (const c of state.colors) {
  //       for (const s of state.sizes) {
  //         const key = `${c.id}_${s.sizeId}`;
  //         if (!existingKeys.has(key)) {
  //           if (
  //             !firstRowFilled &&
  //             filteredOld.length &&
  //             !filteredOld[0].colourId &&
  //             !filteredOld[0].sizeId
  //           ) {
  //             filteredOld[0] = {
  //               ...filteredOld[0],
  //               colourId: c.id,
  //               sizeId: s.sizeId,
  //             };
  //             firstRowFilled = true;
  //           } else {
  //             newVariants.push({
  //               fsNo: fsNo++,
  //               tempId: ulid(),
  //               colourId: c.id,
  //               sizeId: s.sizeId,
  //               itemName: `${state.productName} ${c.name} ${s.sizeName}`,
  //               itemPrefix: state.productGroup?.groupPrefix,
  //               itemNumber: codeCounter++,
  //               itemSufix: state.productSufix,
  //               itemCode: joinWithDash(
  //                 state.productGroup?.groupPrefix,
  //                 codeCounter,
  //                 state.productSufix
  //               ),
  //             });
  //           }
  //         }
  //       }
  //     }

  //     setState((prev) => ({
  //       ...prev,
  //       itemMasterJson: [...filteredOld, ...newVariants],
  //       productNo: codeCounter,
  //     }));
  //   };

  //   generateVariants();
  // }, [
  //   state.productName,
  //   state.colors,
  //   state.sizes,
  //   state.productGroup,
  //   state.productSufix,
  // ]);

  useEffect(() => {
  if (!state.productName || !state.colors.length || !state.sizes.length) return;

  const generateVariants = () => {
    const validColorIds = new Set(state.colors.map((c) => c.id));
    const validSizeIds = new Set(state.sizes.map((s) => s.sizeId));

    const existingItems = state.itemMasterJson;
    const existingKeys = new Set(existingItems.map(i => `${i.colourId}_${i.sizeId}`));

    // Start from the highest existing number
    let codeCounter= Math.max(
      ...existingItems.map(i => Number(i.itemNumber) || 0),
      Number(state.productGroup?.maximumProductCode) || 0
    );

    let fsNo = existingItems.length + 1;
    const newVariants = [];

    for (const c of state.colors) {
      for (const s of state.sizes) {
        const key = `${c.id}_${s.sizeId}`;
        if (!existingKeys.has(key)) {
          const currentNumber = codeCounter++;
          newVariants.push({
            fsNo: fsNo++,
            tempId: ulid(),
            colourId: c.id,
            sizeId: s.sizeId,
            itemNumber: currentNumber,
            itemPrefix: state.productGroup?.groupPrefix,
            itemSufix: state.productSufix,
            itemCode: joinWithDash(
              state.productGroup?.groupPrefix,
              currentNumber,
              state.productSufix
            ),
            itemName: `${state.productName} ${c.name} ${s.sizeName}`,
          });
        }
      }
    }

    if (newVariants.length > 0) {
      setState(prev => ({
        ...prev,
        itemMasterJson: [...prev.itemMasterJson, ...newVariants],
        productNo: codeCounter,
      }));
    }
  };

  generateVariants();
}, [state.productName, state.productGroup, state.productSufix]);



  const generateProductBalance = (stores, itemMasterJson, finYear) => {
    if (!stores?.length || !itemMasterJson?.length) return [];

    const existingKeys = new Set(); // optionally can include old balances if needed
    let fsNo = 1;

    return itemMasterJson.flatMap((item) =>
      stores
        .map(({ storeId, divisionId }) => {
          const key = `${storeId}_${item.colourId}_${item.sizeId}`;
          if (existingKeys.has(key)) return null;
          existingKeys.add(key);
          return {
            _id: ulid(),
            entryId: 0,
            tempId: item.tempId,
            itemId: item?.itemId ?? 0,
            storeId,
            divisionId,
            finYearId: finYear,
            colourId: item.colourId,
            sizeId: item.sizeId,
            fsNo: fsNo++,
          };
        })
        .filter(Boolean)
    );
  };

  const handlePanels = (panel) => (event, isExpanded) => {
    setExpanded((prev) => ({
      ...prev,
      [panel]: isExpanded,
    }));
  };

  
  function handleChange(key, val) {
    setState((prev) => ({
      ...prev,
      [key]: val,
    }));
  }

  // const handleGenerate = () => {
  //   const validColorIds = new Set(state.colors.map((c) => c.id));
  //   const validSizeIds = new Set(state.sizes.map((s) => s.sizeId));

  //   const filteredOld = state.itemMasterJson.filter((item) =>
  //     isValidItem(item, validColorIds, validSizeIds)
  //   );
  //   const existingKeys = getValidItemKeys(filteredOld);

  //   let fsNo = filteredOld.length + 1;
  //   let newVariants = [];
  //   let firstRowFilled = false;

  //   // 🔹 Calculate highest number ONCE
  //   const highestNum = Math.max(
  //     ...filteredOld.map((item) => {
  //       const num = parseInt(item.itemCode?.match(/\d+/)?.[0], 10);
  //       return isNaN(num) ? 0 : num;
  //     }),
  //     0
  //   );

  //   // 🔹 Decide starting code counter
  //   let codeCounter =
  //     filteredOld.length > 0 && filteredOld[0].colourId && filteredOld[0].sizeId
  //       ? highestNum + 1
  //       : Number(state.productGroup?.maximumProductCode);

  //   // 🔹 Generate or reuse first row
  //   for (const color of state.colors) {
  //     for (const size of state.sizes) {
  //       const key = generateItemKey(color.id, size.sizeId);

  //       if (!existingKeys.has(key)) {
  //         if (
  //           !firstRowFilled &&
  //           filteredOld.length > 0 &&
  //           !filteredOld[0].colourId &&
  //           !filteredOld[0].sizeId
  //         ) {
  //           // Update first row
  //           filteredOld[0] = {
  //             ...filteredOld[0],
  //             colourId: color.id,
  //             sizeId: size.sizeId,
  //             itemName: `${state?.productName ?? ""} ${color.name ?? ""} ${
  //               size?.sizeName ?? ""
  //             }`,
  //           };

  //           // If we started from productNumber, now shift codeCounter to highestNum+1
  //           if (
  //             codeCounter === Number(state.productGroup?.maximumProductCode)
  //           ) {
  //             codeCounter = highestNum + 1;
  //           }

  //           firstRowFilled = true;
  //         } else {
  //           // Create new variant
  //           const currentNumber = codeCounter++;
  //           newVariants.push({
  //             fsNo: fsNo++,
  //             itemId: 0,
  //             tempId: ulid(),
  //             colourId: color.id,
  //             sizeId: size.sizeId,
  //             itemName: `${state?.productName ?? ""} ${color.name ?? ""} ${
  //               size?.sizeName ?? ""
  //             }`,
  //             itemPrefix: state.productGroup?.groupPrefix,
  //             itemNumber: currentNumber,
  //             itemSufix: state.productSufix,
  //             itemCode: joinWithDash(
  //               state.productGroup?.groupPrefix,
  //               currentNumber,
  //               state.productSufix
  //             ),
  //           });
  //         }
  //       }
  //     }
  //   }

  //   setState((prev) => ({
  //     ...prev,
  //     itemMasterJson: [...filteredOld, ...newVariants],
  //     productNo: codeCounter,
  //   }));
  // };
const handleGenerate = () => {
  const validColorIds = new Set(state.colors.map((c) => c.id));
  const validSizeIds = new Set(state.sizes.map((s) => s.sizeId));

  const filteredOld = state.itemMasterJson.filter((item) =>
    isValidItem(item, validColorIds, validSizeIds)
  );
  const existingKeys = getValidItemKeys(filteredOld);

  let fsNo = filteredOld.length + 1;
  let newVariants = [];
  let firstRowFilled = false;

  // 🔹 1. Find highest number among existing valid items
  const highestNumInExisting = Math.max(
    ...filteredOld.map((item) => {
      const num = parseInt(item.itemCode?.match(/\d+/)?.[0], 10);
      return isNaN(num) ? 0 : num;
    }),
    0
  );

  // 🔹 2. Use whichever is greater: backend's maximumProductCode or state's current productNo
   let codeCounter  = Math.max(
    Number(state.productGroup?.maximumProductCode) || 0,
    state.productNo || 0,
    highestNumInExisting
  );


  // 🔹 4. Loop through all color-size combos
  for (const color of state.colors) {
    for (const size of state.sizes) {
      const key = generateItemKey(color.id, size.sizeId);

      if (!existingKeys.has(key)) {
        if (
          !firstRowFilled &&
          filteredOld.length > 0 &&
          !filteredOld[0].colourId &&
          !filteredOld[0].sizeId
        ) {
          // 🟢 Reuse and fill first empty row
          filteredOld[0] = {
            ...filteredOld[0],
            colourId: color.id,
            sizeId: size.sizeId,
            itemName: `${state?.productName ?? ""} ${color.name ?? ""} ${
              size?.sizeName ?? ""
            }`,
            itemNumber: codeCounter,
            itemCode: joinWithDash(
              state.productGroup?.groupPrefix,
              codeCounter,
              state.productSufix
            ),
          };

          codeCounter++; // increment for next variant
          firstRowFilled = true;
        } else {
          // 🟢 Create a brand-new variant
          const currentNumber = codeCounter++;
          newVariants.push({
            fsNo: fsNo++,
            itemId: 0,
            tempId: ulid(),
            colourId: color.id,
            sizeId: size.sizeId,
            itemName: `${state?.productName ?? ""} ${color.name ?? ""} ${
              size?.sizeName ?? ""
            }`,
            itemPrefix: state.productGroup?.groupPrefix,
            itemNumber: currentNumber,
            itemSufix: state.productSufix,
            itemCode: joinWithDash(
              state.productGroup?.groupPrefix,
              currentNumber,
              state.productSufix
            ),
          });
        }
      }
    }
  }

  // 🔹 5. Save new data and update the "next available" number
  setState((prev) => ({
    ...prev,
    itemMasterJson: [...filteredOld, ...newVariants],
    productNo: codeCounter, // store next available number for future calls
  }));
};

  const handleDivNStores = ({ stores, divisions }) => {
    console.log("Stores:", stores, "Divisions:", divisions);
    setSelectedStores(stores);
    setState((prev) => ({ ...prev, divisions }));

    // // Only generate default item if empty
    // const imj = state.itemMasterJson.length
    //   ? state.itemMasterJson
    //   : [
    //       createDefaultItem({
    //         productName: state.productName,
    //         color,
    //         size,
    //         groupPrefix: state.productGroup?.groupPrefix,
    //         maxCode: state.productGroup?.maximumProductCode,
    //         productSuffix: state.productSufix,
    //       }),
    //     ];

    // setState((prev) => ({
    //   ...prev,
    //   itemMasterJson: imj,
    //   productBalanceJson: generateProductBalance(stores, imj, fin_year),
    // }));
  };

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files);
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: ulid(),
    }));
    setImages((prevImages) => [...prevImages, ...newImages]);
  };

  const handleRemoveImage = (id) => {
    setImages((prevImages) => prevImages.filter((image) => image.id !== id));
  };

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image.preview));
    };
  }, [images]);

  // useEffect(() => {
  //   if (
  //     !state.productName &&
  //     (!Array.isArray(state.colors) || state.colors.length === 0) &&
  //     (!Array.isArray(state.sizes) || state.sizes.length === 0)
  //   ) {
  //     return;
  //   }
  //   let codeCounter = Number(state.productGroup?.maximumProductCode);
  //   const updatedItems = state.itemMasterJson.map((item) => {
  //     const c = color?.find((c) => c.id === item.colourId) || {};
  //     const s = size?.find((s) => s.sizeId === item.sizeId) || {};

  //     const parts = (item.itemCode || "").split("-");
  //     const base =
  //       parts.slice(0, -1).join("-") ||
  //       joinWithDash(state.productGroup?.groupPrefix, codeCounter++);

  //     return {
  //       ...item,
  //       itemName: `${state.productName ?? ""} ${c.name ?? ""} ${
  //         s.sizeName ?? ""
  //       }`,
  //       itemCode: joinWithDash(base, state.productSufix ?? parts.at(-1) ?? ""),
  //       // itemCode: `${state.productCode ?? ""}${c.colourAlia ?? ""}${
  //       //   s.sizeAlia ?? ""
  //       // }`,
  //     };
  //   });

  //   setState((prev) => ({
  //     ...prev,
  //     itemMasterJson: updatedItems,
  //   }));
  // }, [
  //   state.productName,
  //   state.productSufix,
  //   state.colors,
  //   state.sizes,
  //   color,
  //   size,
  // ]);

  const handleSaveForm = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const {
      productName,
      productAlia,
      productGroup: { groupId, groupNature, groupPrefix, maximumProductCode },
      productClass,
      uomIdMain: { id: main },
      uomIdSub: { id: sub },
      psRelationMain,
      psRelationSub,
      commodityId,
      minimumLevel,
      maximumLevel,
      masterRate,
      productMRP,
      productDescriptionEnglish,
      productDescriptionHindi,
      productRemark,
      consumableProduct,
      criticalProduct,
      itemMasterJson,
      productBalanceJson,
      productComponentJson,
      masterDivisionJson,
      divisions,
    } = state;
    try {
      const validationRes = await createProductValidationSchema.validate(
        {
          productName,
          productGroupId: groupId,
          uomIdMain: main,
          uomIdSub: sub,
          commodityId,
          productAlia,
        },
        { abortEarly: false }
      );
      if (validationRes) {
        const imj = itemMasterJson.length
          ? itemMasterJson
          : [
              createDefaultItem({
                productName,
                color,
                size,
                groupPrefix: state.productGroup?.groupPrefix,
                maxCode: state.productGroup?.maximumProductCode,
                productSuffix: state.productSufix,
              }),
            ];
        const pbJson = generateProductBalance(selectedStores, imj, fin_year);
        let md = createDivisionArray(
            divisions,
            isEdit ? masterDivisionJson : []
          ),
          toast = "";

        let payload = {
          productName,
          productAlia,
          productGroupId: groupId,
          productNature: groupNature,
          productClass,
          uomIdMain: main,
          uomIdSub: sub,
          psRelationMain,
          psRelationSub,
          commodityId,
          minimumLevel,
          maximumLevel,
          masterRate,
          productMRP,
          productDescriptionEnglish,
          productDescriptionHindi,
          productRemark,
          consumableProduct,
          criticalProduct,
          divisionId: div.divisionId,
          finYearId: fin_year,
          updateId: 1,
          itemMasterJson: imj,
          productBalanceJson: pbJson,
          productComponentJson,
          masterDivisionJson: md,
        };

        if (mode === "create") {
          await createPrd(payload).unwrap();
          toast = "Product Added Successfully!";
        } else {
          payload.productId = prdData?.productId ?? null;
          payload.updateId = prdData?.updateId + 1;
          await updatePrd(payload).unwrap();
          toast = "Product Updated Successfully!";
        }
        dispatch(showToast({ message: toast }));
      }
      navigate(pathNames.Product);
    } catch (error) {
      console.log("err", error);
      const errObj = parseError(error);
      setState({
        ...state,
        errors: errObj,
      });
      if (Object?.keys(errObj)?.length === 0) {
        dispatch(
          showToast({
            message:
              error?.data?.message ?? error?.message ?? "Something Went Wrong",
            alert: { variant: "filled", color: "error" },
          })
        );
      }
    } finally {
      dispatch(setLoader(false));
    }
  };

  const handleAdd = () => {
    if (!state.newComponent) {
      dispatch(
        showToast({
          message: "Please select a component first",
          alert: { variant: "filled", color: "error" },
        })
      );
      return;
    }
    const exists = state.productComponentJson.some(
      (entry) => entry.componentId === state.newComponent
    );

    if (exists) {
      dispatch(
        showToast({
          message: "This Component is already added!",
          alert: { variant: "filled", color: "error" },
        })
      );
      return;
    }
    setState((prevState) => ({
      ...prevState,
      productComponentJson: [
        ...prevState.productComponentJson,
        {
          componentId: state.newComponent,
          fsNo: state.productComponentJson.length + 1,
        },
      ],
      newComponent: {},
    }));

    if (tableRef.current) {
      tableRef.current.scrollTop = tableRef.current.scrollHeight;
    }
  };

  const handleRemove = (id) => {
    setState((prevState) => {
      const uc = prevState.productComponentJson.filter(
        (c) => c.componentId !== id
      );
      return {
        ...prevState,
        productComponentJson: uc,
      };
    });
  };

  const handleSave = () => {
    if (state.editing) {
      if (!state.editingCmp) {
        setState((prevState) => ({
          ...prevState,
          editing: false,
          editingCmp: null,
        }));
        return;
      }

      const isDuplicate = state.productComponentJson.some(
        (entry) => entry.componentId === state.editingCmp
      );

      if (isDuplicate) {
        dispatch(
          showToast({
            message: "This Component is already added!",
            alert: { variant: "filled", color: "error" },
          })
        );
        return;
      }

      setState((prevState) => {
        const uc = prevState.productComponentJson.filter(
          (c) => c !== state.editing
        );
        uc.push(state.editingCmp);
        return {
          ...prevState,
          productComponentJson: uc,
          editing: false,
          editingCmp: null,
        };
      });
    }
  };
  console.log("sele", selectedStores, state.divisions);
  const isVarinatDisable =
    state.colors.length === 0 ||
    state.sizes.length === 0 ||
    !state?.productName?.trim();
  const generateVariantsTooltipText = isVarinatDisable
    ? "Please enter a Product Name (in Product Details) and select at least one Color and one Size to generate variants."
    : "";

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      maxWidth="100%"
      sx={GlobalStyles.grid}
    >
      <Grid size={{ xs: 12, sm: 12, md: 10, lg: 8 }}>
        <MainCard shadow={20} boxShadow>
          {/* Section 1: Product Details */}
          <Accordion
            expanded={expanded.panel1}
            onChange={handlePanels("panel1")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel1-content"
              id="panel1-header"
            >
              <Title title=" Product Details" titleStyle={{ color: "black" }} />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Grid container spacing={2}>
                <Grid
                  size={{ xs: 6 }}
                  sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                >
                  <MainCard
                    title="Product"
                    secondary={
                      <FormControlLabel
                        label="Are variants used"
                        control={
                          <Checkbox
                            checked={state.itemMasterExists}
                            disabled={state.itemMasterJson.some(
                              (item) =>
                                item.colourId != null && item.sizeId != null
                            )}
                            onChange={(e) =>
                              handleChange("itemMasterExists", e.target.checked)
                            }
                          />
                        }
                      />
                    }
                    {...styles.card}
                  >
                    <AutoComplete
                      label="Group"
                      placeholder="Select Group"
                      data={prdGrp}
                      value={state?.productGroup?.groupId}
                      onChange={(e) => handleChange("productGroup", e)}
                      returnObj
                      idKey="groupId"
                      labelKey="groupName"
                      error={state?.errors?.productGroupId ?? ""}
                      isLoading={prdGrpFetch}
                      {...(mode !== "edit" && {
                        onFocus: () => handleChange("prdGrpFetch", true),
                      })}
                      sx={styles.input}
                    />

                    <Input
                      required
                      label="Product Name"
                      placeholder="Enter Product Name"
                      value={state.productName}
                      error={state?.errors?.productName ?? ""}
                      onChange={(e) =>
                        handleChange("productName", e.target.value)
                      }
                      sx={styles.input}
                    />
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Input
                        required
                        disabled
                        label="Prefix"
                        placeholder="Enter Product Prefix"
                        value={state.productGroup?.groupPrefix ?? ""}
                        error={state?.errors?.productPrefix ?? ""}
                        onChange={(e) =>
                          setState({
                            ...state,
                            productGroup: {
                              ...state.productGroup,
                              groupPrefix: e.target.value,
                            },
                          })
                        }
                        sx={styles.input}
                      />
                      <Typography whiteSpace="nowrap" variant="subtitle1">
                        -
                      </Typography>
                      <Input
                        disabled
                        required
                        label="Number"
                        type="number"
                        placeholder="Enter Product Number"
                        value={state.productGroup?.maximumProductCode ?? 1}
                        // error={state?.errors?.productNumber ?? ""}
                        // onChange={(e) =>
                        //   handleChange("productNumber", e.target.value)
                        // }
                        sx={styles.input}
                      />
                      <Typography whiteSpace="nowrap" variant="subtitle1">
                        -
                      </Typography>
                      <Input
                        required
                        label="Suffix"
                        placeholder="Enter Product Suffix"
                        value={state.productSufix}
                        error={state?.errors?.productSufix ?? ""}
                        onChange={(e) =>
                          handleChange("productSufix", e.target.value)
                        }
                        sx={styles.input}
                      />
                    </Stack>

                    <Stack direction="row" spacing={1}>
                      <Input
                        label="Alias"
                        placeholder="Enter Alias"
                        value={state.productAlia}
                        error={state?.errors?.productAlia ?? ""}
                        onChange={(e) =>
                          handleChange(
                            "productAlia",
                            e.target.value?.toUpperCase()
                          )
                        }
                        sx={styles.input}
                      />
                      <AutoComplete
                        label="Class"
                        placeholder="Select Class"
                        data={productClasses}
                        value={state.productClass}
                        onChange={(e) => handleChange("productClass", e)}
                        sx={styles.input}
                      />
                    </Stack>
                  </MainCard>
                  <MainCard title="Unit of Measurement" {...styles.card}>
                    <Stack direction="row" spacing={1}>
                      <AutoComplete
                        label="Primary"
                        placeholder="Select Primary Uom"
                        data={uom}
                        value={state?.uomIdMain?.id}
                        returnObj
                        onChange={(e) => handleChange("uomIdMain", e)}
                        error={state?.errors?.uomIdMain ?? ""}
                        isLoading={uomFetch}
                        {...(mode !== "edit" && {
                          onFocus: () => handleChange("uomFetch", true),
                        })}
                        sx={styles.input}
                      />

                      <AutoComplete
                        label="Secondary"
                        placeholder="Select Secondary Uom"
                        data={uom}
                        value={state?.uomIdSub?.id}
                        returnObj
                        onChange={(e) => handleChange("uomIdSub", e)}
                        error={state?.errors?.uomIdSub ?? ""}
                        isLoading={uomFetch}
                        {...(mode !== "edit" && {
                          onFocus: () => handleChange("uomFetch", true),
                        })}
                        sx={styles.input}
                      />
                    </Stack>
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      mt={1}
                    >
                      <Input
                        type="number"
                        endAdornment={state?.uomIdMain?.name}
                        value={state.psRelationMain}
                        onChange={(e) =>
                          handleChange("psRelationMain", e.target.value)
                        }
                        sx={styles.input}
                      />
                      <Typography whiteSpace="nowrap" variant="subtitle1">
                        =
                      </Typography>
                      <Input
                        type="number"
                        endAdornment={state?.uomIdSub?.name}
                        value={state.psRelationSub}
                        onChange={(e) =>
                          handleChange("psRelationSub", e.target.value)
                        }
                        sx={styles.input}
                      />
                    </Stack>
                  </MainCard>

                  <MainCard title="Additional Details" {...styles.card}>
                    <Input
                      maxLength={500}
                      label="Description"
                      placeholder="Enter Description"
                      multiline
                      rows={4.15}
                      value={state.productDescriptionEnglish}
                      onChange={(e) =>
                        handleChange(
                          "productDescriptionEnglish",
                          e.target.value
                        )
                      }
                      sx={styles.input}
                    />
                    <Input
                      label="Description (Hindi)"
                      placeholder="हिंदी में विवरण दर्ज करें"
                      value={state.productDescriptionHindi}
                      multiline
                      lang="hi"
                      rows={4.15}
                      onChange={(e) =>
                        handleChange("productDescriptionHindi", e.target.value)
                      }
                      sx={styles.input}
                    />
                    {/* <Stack direction="row" spacing={1}>
                      <AutoComplete
                        label="Purchase A/C"
                        placeholder=" Select Purchase A/C"
                        data={prch}
                        sx={styles.input}
                      />
                      <AutoComplete
                        label="Sale A/C"
                        placeholder=" Select Sale A/C"
                        data={sale}
                        sx={styles.input}
                      />
                    </Stack> */}
                    <AutoComplete
                      label="Gst Commodity"
                      placeholder="Select Gst Commodity"
                      data={cmdt}
                      value={state.commodityId}
                      onChange={(e) => handleChange("commodityId", e)}
                      error={state?.errors?.commodityId ?? ""}
                      isLoading={cmdtFetch}
                      {...(mode !== "edit" && {
                        onFocus: () => handleChange("cmdtFetch", true),
                      })}
                      sx={styles.input}
                    />
                  </MainCard>
                </Grid>
                <Grid
                  size={{ xs: 6 }}
                  sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                >
                  <MainCard title="Components" {...styles.card}>
                    <TableContainer
                      ref={tableRef}
                      component={SimpleBarScroll}
                      sx={{ height: 212, position: "relative" }}
                    >
                      <Table size="small">
                        <TableHead className="sticky-header">
                          <TableRow>
                            <TableCell sx={{ py: 0.5 }}>Name</TableCell>
                            <TableCell
                              sx={{
                                py: 0.5,
                                width: "5px",
                                textAlign: "center",
                              }}
                            >
                              Action
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {state.productComponentJson.map(
                            ({ componentId }, index) => (
                              <TableRow key={index}>
                                <TableCell sx={{ py: 0.5 }}>
                                  {state.editing === componentId ? (
                                    <AutoComplete
                                      value={state.editingCmp || componentId}
                                      onChange={(e) =>
                                        handleChange("editingCmp", e)
                                      }
                                      data={cmpData}
                                      textFieldSX={{
                                        "& .MuiInputBase-root": {
                                          height: "35px",
                                        },
                                      }}
                                      sx={styles.input}
                                    />
                                  ) : cmpData.length > 0 ? (
                                    cmpData.find((c) => c.id === componentId)
                                      ?.name ?? ""
                                  ) : (
                                    ""
                                  )}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    py: 0.5,
                                    width: "5px",
                                    textAlign: "center",
                                  }}
                                >
                                  {state.editing !== componentId ? (
                                    <Stack
                                      direction="row"
                                      spacing={1}
                                      justifyContent="center"
                                    >
                                      <IconButton
                                        area-label="edit"
                                        color="primary"
                                        onClick={() =>
                                          handleChange("editing", componentId)
                                        }
                                      >
                                        <EditOutlined style={styles.icon} />
                                      </IconButton>
                                      <IconButton
                                        area-label="delete"
                                        color="error"
                                        onClick={() =>
                                          handleRemove(componentId)
                                        }
                                      >
                                        <DeleteOutlineOutlined
                                          style={styles.icon}
                                        />
                                      </IconButton>
                                    </Stack>
                                  ) : (
                                    <Btn
                                      aria-label="save"
                                      variant="text"
                                      title="Save"
                                      onClick={handleSave}
                                    />
                                  )}
                                </TableCell>
                              </TableRow>
                            )
                          )}
                          <TableRow>
                            <TableCell sx={{ py: 0.5 }}>
                              <AutoComplete
                                data={cmpData}
                                value={state.newComponent}
                                onChange={(e) =>
                                  handleChange("newComponent", e)
                                }
                                textFieldSX={{
                                  "& .MuiInputBase-root": {
                                    height: "35px",
                                  },
                                }}
                                isLoading={cmpDataFetch}
                                {...(mode !== "edit" && {
                                  onFocus: () =>
                                    handleChange("cmpDataFetch", true),
                                })}
                                sx={styles.input}
                              />
                            </TableCell>
                            <TableCell
                              sx={{
                                py: 0.5,
                                width: "5px",
                                textAlign: "center",
                              }}
                            >
                              <Typography
                                className="hoverEffect"
                                onClick={handleAdd}
                              >
                                Add
                              </Typography>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </MainCard>
                  <MainCard title="Levels" {...styles.card}>
                    <Stack direction="row" spacing={1}>
                      <Input
                        label="Minimum"
                        placeholder="Enter Minimum"
                        value={state.minimumLevel}
                        onChange={(e) =>
                          handleChange("minimumLevel", e.target.value)
                        }
                        sx={styles.input}
                      />
                      <Input
                        label="Maximum"
                        placeholder="Enter Maximum"
                        value={state.maximumLevel}
                        onChange={(e) =>
                          handleChange("maximumLevel", e.target.value)
                        }
                        sx={styles.input}
                      />
                    </Stack>
                  </MainCard>
                  <MainCard title="Pricing" {...styles.card}>
                    <Stack direction="row" spacing={1}>
                      <Input
                        label="Master Rate"
                        placeholder="Enter Master Rate"
                        type="number"
                        value={state.masterRate}
                        onChange={(e) =>
                          handleChange("masterRate", e.target.value)
                        }
                        sx={styles.input}
                      />

                      <Input
                        label="MRP"
                        placeholder="Enter MRP"
                        type="number"
                        value={state.productMRP}
                        onChange={(e) =>
                          handleChange("productMRP", e.target.value)
                        }
                        sx={styles.input}
                      />
                    </Stack>
                  </MainCard>
                  <Box sx={{ display: "flex", gap: 1, ml: 1 }}>
                    <FormControlLabel
                      label="Consumable Product"
                      control={
                        <Checkbox
                          checked={state.consumableProduct}
                          onChange={(e) =>
                            handleChange("consumableProduct", e.target.checked)
                          }
                        />
                      }
                      sx={{ mt: -1 }}
                    />
                    <FormControlLabel
                      label="Critical Product"
                      control={
                        <Checkbox
                          checked={state.criticalProduct}
                          onChange={(e) =>
                            handleChange("criticalProduct", e.target.checked)
                          }
                        />
                      }
                      sx={{ mt: -1 }}
                    />
                  </Box>
                  <MainCard
                    title="Remark"
                    // {...styles.card}
                    {...(() => {
                      const { headerSX, ...rest } = styles.card ?? {};
                      return { ...rest, headerSX: { py: 0.5 } };
                    })()}
                  >
                    <Input
                      // label="Remark"
                      placeholder="Enter Remark"
                      value={state.productRemark}
                      multiline
                      rows={4}
                      onChange={(e) =>
                        handleChange("productRemark", e.target.value)
                      }
                      sx={styles.input}
                    />
                  </MainCard>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
          {/* Section 2: Variants */}
          <Accordion
            disabled={!state.itemMasterExists}
            {...(state.itemMasterExists && {
              expanded: expanded.panel2,
              onChange: handlePanels("panel2"),
            })}
            sx={styles.acd}
          >
            <AccordionSummary
              aria-controls="panel2-content"
              id="panel2-header"
              {...styles.acdSmry}
            >
              <Title title="Product Variants" titleStyle={{ color: "black" }} />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <AutoComplete
                  label="Colors"
                  multiple
                  data={color}
                  tagLimit={5}
                  value={state.colors?.map((c) => c.id)}
                  returnObj
                  // idKey="colourId"
                  // labelKey="colourName"
                  closeOnSelect={true}
                  isLoading={colorFetch}
                  {...(mode !== "edit" && {
                    onFocus: () => handleChange("colorFetch", true),
                  })}
                  onChange={(e) => handleChange("colors", e)}
                />
                <AutoComplete
                  label="Sizes"
                  multiple
                  data={size}
                  tagLimit={5}
                  value={state.sizes?.map((s) => s.sizeId)}
                  returnObj
                  idKey="sizeId"
                  labelKey="sizeName"
                  closeOnSelect={true}
                  isLoading={sizeFetch}
                  {...(mode !== "edit" && {
                    onFocus: () => handleChange("sizeFetch", true),
                  })}
                  onChange={(e) => handleChange("sizes", e)}
                />
                <Stack>
                  <Tooltip
                    title={generateVariantsTooltipText}
                    placement="top"
                    arrow
                  >
                    <Button
                      variant="contained"
                      color="success"
                      sx={{ width: "fit-content", px: 4 }}
                      onClick={handleGenerate}
                      disabled={isVarinatDisable}
                    >
                      Generate
                    </Button>
                  </Tooltip>
                </Stack>
              </Stack>
              {state?.itemMasterJson?.length > 0 && (
                // state.colors.length > 0 &&
                // state.sizes.length > 0 &&
                <TableContainer
                  component={Paper}
                  variant="elevation"
                  sx={{ maxHeight: 260, overflowY: "auto", mt: 1 }}
                >
                  <Table size="small">
                    <TableHead className="sticky-header">
                      <TableRow>
                        <TableCell align="center">Sr No</TableCell>
                        <TableCell align="center">Item Name</TableCell>
                        <TableCell align="center" width="15%">
                          Item Code
                        </TableCell>
                        <TableCell>Color</TableCell>
                        <TableCell>Size</TableCell>
                        <TableCell align="center">Action</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {state?.itemMasterJson?.map((variant, index) => (
                        <TableRow key={index}>
                          <TableCell align="center">{index + 1}</TableCell>
                          <TableCell align="center">
                            <TextField
                              fullWidth
                              // size="small"
                              variant="outlined"
                              value={variant.itemName}
                              onChange={(e) => {
                                const ud = [...state.itemMasterJson];
                                ud[index].itemName = e.target.value;
                                handleChange("itemMasterJson", ud);
                              }}
                              // InputProps={{
                              //   sx: {
                              //     "& .MuiOutlinedInput-notchedOutline": {
                              //       border: "none",
                              //     },
                              //     "&:hover .MuiOutlinedInput-notchedOutline": {
                              //       border: "none",
                              //     },
                              //     "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              //       border: "none",
                              //     },
                              //   },
                              // }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <TextField
                              // size="small"
                              variant="outlined"
                              value={variant.itemCode}
                              onChange={(e) => {
                                const ud = [...state.itemMasterJson];
                                ud[index].itemCode = e.target.value;
                                handleChange("itemMasterJson", ud);
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            {color?.find((c) => c.id === variant.colourId)
                              ?.name ?? ""}
                          </TableCell>
                          <TableCell>
                            {size?.find((s) => s.sizeId === variant.sizeId)
                              ?.sizeName ?? ""}
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              color="error"
                              disabled={variant?.referenceExists}
                              onClick={() => {
                                const ud = state.itemMasterJson.filter(
                                  (_, i) => i !== index
                                );
                                handleChange("itemMasterJson", ud);
                              }}
                            >
                              <DeleteOutlineOutlined />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </AccordionDetails>
          </Accordion>
          {/* Section 3: Store Selection */}
          <Accordion
            expanded={expanded.panel3}
            onChange={handlePanels("panel3")}
            sx={styles.acd}
          >
            <AccordionSummary
              {...styles.acdSmry}
              aria-controls="panel3-content"
              id="panel3-header"
            >
              <Title
                title="Division & Store Selection"
                titleStyle={{ color: "black" }}
              />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <StoreMapping
                mode={mode}
                onSelectionChange={handleDivNStores}
                divisions={state?.masterDivisionJson}
                stores={state?.productBalanceJson}
              />
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded.panel5}
            onChange={handlePanels("panel5")}
            sx={styles.acd}
          >
            <AccordionSummary
              aria-controls="panel5-content"
              id="panel5-header"
              {...styles.acdSmry}
            >
              <Title title="Image Upload" titleStyle={{ color: "black" }} />
            </AccordionSummary>
            <AccordionDetails sx={{ padding: 3, backgroundColor: "white" }}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                multiple
                accept="image/jpeg,image/png,image/jpg"
                style={{ display: "none" }}
              />
              <Grid container spacing={2}>
                <Grid ize={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                  <Button
                    variant="dashed"
                    color="secondary"
                    onClick={() => fileInputRef.current.click()}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 3,
                      borderRadius: "8px",
                      height: "192px",
                      width: "100%",
                      transition: "all 200ms ease-in-out",
                      "&:hover": {
                        borderColor: "#00BCD4",
                        color: "#00BCD4",
                        backgroundColor: "rgba(0, 188, 212, 0.04)",
                      },
                    }}
                  >
                    <AddAPhoto sx={{ fontSize: "3rem", marginBottom: 1 }} />
                    <Typography variant="body2" sx={{ textAlign: "center" }}>
                      Click to Upload
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ textAlign: "center", marginTop: 0.5 }}
                    >
                      (JPG, PNG, JPEG)
                    </Typography>
                  </Button>
                </Grid>
                {/* Display Uploaded Images */}
                {images.map((image) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={image.id}>
                    <Box
                      sx={{
                        position: "relative",
                        height: "192px",
                        width: "100%",
                        borderRadius: "8px",
                        overflow: "hidden",
                        boxShadow: 2,
                        transition: "all 300ms ease-in-out",
                        "&:hover": {
                          transform: "scale(1.05)",
                        },
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <img
                        src={image.preview}
                        alt={image.file.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      <Box
                        sx={{
                          position: "absolute",
                          inset: 0,
                          backgroundColor: "rgba(0, 0, 0, 0.5)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: 0,
                          transition: "opacity 300ms",
                          "&:hover": {
                            opacity: 1,
                          },
                        }}
                      >
                        <IconButton
                          onClick={() => handleRemoveImage(image.id)}
                          sx={{ color: "white" }}
                          aria-label="remove image"
                        >
                          <Close />
                        </IconButton>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 4,
              gap: 2,
            }}
          >
            <Btn
              title="Cancel"
              variant="outlined"
              onClick={() => navigate(pathNames.Product)}
              btnStyle={styles.btn}
            />
            <Tooltip
              arrow
              placement="top"
              title={
                state.productBalanceJson?.length === 0
                  ? "Please select at least one store to proceed"
                  : ""
              }
            >
              <span>
                <Btn
                  title={mode === "create" ? "Add Product" : "Update Product"}
                  startIcon={<SaveIcon />}
                  onClick={handleSaveForm}
                  disabled={selectedStores?.length === 0}
                  btnStyle={styles.btn}
                />
              </span>
            </Tooltip>
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default CreateOrEditPrd;

const styles = {
  icon: {
    fontSize: "16px",
  },
  tCell: {
    "&.MuiTableCell-root": {
      padding: "10px",
    },
  },
  card: {
    className: "shadow-inner",
    headerSX: { py: 1 },
    contentSX: {
      pt: 1,
      gap: 1,
      display: "flex",
      flexDirection: "column",
    },
    border: true,
    sx: {
      bgcolor: "rgb(249 250 251 / var(--tw-bg-opacity, 1))",
      borderColor: "rgb(229 231 235 / var(--tw-border-opacity, 1))",
    },
  },
  input: {
    bgcolor: "white",
  },
  acd: {
    marginBottom: 3,
    borderRadius: "8px",
    boxShadow: 3,
    transition: "all 300ms ease-in-out",
    "& button:focus, & button:focus-visible": {
      outline: "none",
    },
  },
  acdSmry: {
    expandIcon: <ExpandMoreIcon sx={{ color: "#5c5cf0" }} />,
    sx: {
      backgroundColor: "#EEEDFC",
      borderBottom: "1px solid",
      borderColor: "#D5D1F8",
      borderTopLeftRadius: "8px",
      borderTopRightRadius: "8px",
      "&:hover": {
        backgroundColor: "#B9B2F3",
      },
      "&.Mui-expanded": {
        backgroundColor: "#9C93EE",
      },
      transition: "background-color 200ms ease-in-out",
    },
  },
  btn: {
    width: "fit-content",
  },
};
