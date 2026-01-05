import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const ProductInfoApi = createApi({
  tagTypes: [
    "store",
    "uom",
    "color",
    "size",
    "ddb",
    "Cmdt",
    "CmpGrp",
    "Cmp",
    "Grp",
    "prd",
    "prdop",
    "cur"
  ],
  reducerPath: "ProductInfoApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    //------------------Store Services------------------
    createStore: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createStore,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["store"]),
    }),
    updateStore: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateStore,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["store"]),
    }),
    deleteStore: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteStore(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["store"]),
    }),
    getStore: builder.query({
      query: (args) => {
        return {
          url: endPoints.getStore,
          params: args,
        };
      },
      providesTags: ["store"],
    }),
    getStoreCbo: builder.query({
      query: (args) => ({
        url: endPoints.getStoreCbo,
        params: args,
      }),
    }),
    getStoreById: builder.query({
      query: (id) => endPoints.getStoreById(id),
    }),

    //------------------Uom Services------------------
    createUOM: builder.mutation({
      query: (data) => ({
        url: endPoints.createUOM,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["uom"]),
    }),
    updateUOM: builder.mutation({
      query: (data) => ({
        url: endPoints.updateUOM,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["uom"]),
    }),
    deleteUOM: builder.mutation({
      query: (id) => ({
        url: endPoints.deleteUOM(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["uom"]),
    }),
    getUOM: builder.query({
      query: (args) => ({
        url: endPoints.getUOM,
        params: args,
      }),
      providesTags: ["uom"],
    }),
    getUOMCbo: builder.query({
      query: (args) => ({
        url: endPoints.getUOMCbo,
        params: args,
      }),
    }),
    getUOMById: builder.query({
      query: (id) => endPoints.getUOMById(id),
    }),

    //------------------Color Services------------------
    createColor: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createColor,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["color"]),
    }),
    updateColor: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateColor,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["color"]),
    }),
    deleteColor: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteColor(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["color"]),
    }),
    getColor: builder.query({
      query: (args) => {
        return {
          url: endPoints.getColor,
          params: args,
        };
      },
      providesTags: ["color"],
    }),
    getColorCbo: builder.query({
      query: (args) => ({
        url: endPoints.getColorCbo,
        params: args,
      }),
    }),
    getColorById: builder.query({
      query: (id) => endPoints.getColorById(id),
    }),

    //------------------Size Services------------------
    createSize: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createSize,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["size"]),
    }),
    updateSize: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateSize,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["size"]),
    }),
    deleteSize: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteSize(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["size"]),
    }),
    getSize: builder.query({
      query: (args) => {
        return {
          url: endPoints.getSize,
          params: args,
        };
      },
      providesTags: ["size"],
    }),
    getSizeCbo: builder.query({
      query: (args) => ({
        url: endPoints.getSizeCbo,
        params: args,
      }),
    }),
    getSizeById: builder.query({
      query: (id) => endPoints.getSizeById(id),
    }),

    //------------------DDB Services------------------
    createDDB: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createDDB,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["ddb"]),
    }),
    updateDDB: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateDDB,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["ddb"]),
    }),
    deleteDDB: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteDDB(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["ddb"]),
    }),
    getDDB: builder.query({
      query: (args) => {
        return {
          url: endPoints.getDDB,
          params: args,
        };
      },
      providesTags: ["ddb"],
    }),
    getDDBCbo: builder.query({
      query: (args) => ({
        url: endPoints.getDDBCbo,
        params: args,
      }),
    }),
    getDDBById: builder.query({
      query: (id) => endPoints.getDDBById(id),
    }),
    getDDBDivisionById: builder.query({
      query: (id) => endPoints.getDDBDivisionById(id),
    }),

    //------------------Gst Cmdt Services------------------
    createGstCmdt: builder.mutation({
      query: (data) => ({
        url: endPoints.createGstCmdt,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Cmdt"]),
    }),
    updateGstCmdt: builder.mutation({
      query: (data) => ({
        url: endPoints.updateGstCmdt,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Cmdt"]),
    }),
    deleteGstCmdt: builder.mutation({
      query: (id) => ({
        url: endPoints.deleteGstCmdt(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Cmdt"]),
    }),
    getGstCmdt: builder.query({
      query: (args) => ({
        url: endPoints.getGstCmdt,
        params: args,
      }),
      providesTags: ["Cmdt"],
    }),
    getGstCmdtCbo: builder.query({
      query: (args) => ({
        url: endPoints.getGstCmdtCbo,
        params: args,
      }),
    }),
    getGstCmdtById: builder.query({
      query: (id) => endPoints.getGstCmdtById(id),
    }),

    //------------------Cmp Grp Services------------------
    createCmpGrp: builder.mutation({
      query: (data) => ({
        url: endPoints.createCmpGrp,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["CmpGrp"]),
    }),
    updateCmpGrp: builder.mutation({
      query: (data) => ({
        url: endPoints.updateCmpGrp,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["CmpGrp"]),
    }),
    deleteCmpGrp: builder.mutation({
      query: (id) => ({
        url: endPoints.deleteCmpGrp(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["CmpGrp"]),
    }),
    getCmpGrp: builder.query({
      query: (args) => ({
        url: endPoints.getCmpGrp,
        params: args,
      }),
      providesTags: ["CmpGrp"],
    }),
    getCmpGrpCbo: builder.query({
      query: (args) => ({
        url: endPoints.getCmpGrpCbo,
        params: args,
      }),
    }),
    getCmpGrpById: builder.query({
      query: (id) => endPoints.getCmpGrpById(id),
    }),

    //------------------Component Services------------------
    createComponent: builder.mutation({
      query: (data) => ({
        url: endPoints.createComponent,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Cmp"]),
    }),
    updateComponent: builder.mutation({
      query: (data) => ({
        url: endPoints.updateComponent,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Cmp"]),
    }),
    deleteComponent: builder.mutation({
      query: (id) => ({
        url: endPoints.deleteComponent(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Cmp"]),
    }),
    getComponent: builder.query({
      query: (args) => ({
        url: endPoints.getComponent,
        params: args,
      }),
      providesTags: ["Cmp"],
    }),
    getComponentCbo: builder.query({
      query: (args) => ({
        url: endPoints.getComponentCbo,
        params: args,
      }),
    }),
    getComponentById: builder.query({
      query: (id) => endPoints.getComponentById(id),
    }),

    //------------------Prd Grp Services------------------
    createPrdGrp: builder.mutation({
      query: (data) => ({
        url: endPoints.createPrdGrp,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Grp"]),
    }),
    updatePrdGrp: builder.mutation({
      query: (data) => ({
        url: endPoints.updatePrdGrp,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Grp"]),
    }),
    deletePrdGrp: builder.mutation({
      query: (id) => ({
        url: endPoints.deletePrdGrp(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["Grp"]),
    }),
    getPrdGrp: builder.query({
      query: (args) => ({
        url: endPoints.getPrdGrp,
        params: args,
      }),
      providesTags: ["Grp"],
    }),
    getPrdGrpCbo: builder.query({
      query: (args) => ({
        url: endPoints.getPrdGrpCbo,
        params: args,
      }),
    }),
    getPrdGrpById: builder.query({
      query: (id) => endPoints.getPrdGrpById(id),
    }),

    //------------------Product Services------------------
    createProduct: builder.mutation({
      query: (data) => ({
        url: endPoints.createProduct,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["prd"]),
    }),
    updateProduct: builder.mutation({
      query: (data) => ({
        url: endPoints.updateProduct,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["prd"]),
    }),
    deleteProduct: builder.mutation({
      query: ({ id, finYear }) => ({
        url: endPoints.deleteProduct(id, finYear),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["prd"]),
    }),
    getProduct: builder.query({
      query: (args) => ({
        url: endPoints.getProduct,
        params: args,
      }),
      providesTags: ["prd"],
    }),
    getProductCbo: builder.query({
      query: (args) => ({
        url: endPoints.getProductCbo,
        params: args,
      }),
    }),
    getLineItemsCbo: builder.query({
      query: (args) => ({
        url: endPoints.getLineItemsCbo,
        params: args,
      }),
    }),
    getProductById: builder.query({
      query: (id) => endPoints.getProductById(id),
    }),
    getCmpByPrdId: builder.query({
      query: (id) => endPoints.getCmpByPrdId(id),
      refetchOnMountOrArgChange: true,
    }),
    getPrdBalByPrdId: builder.query({
      query: ({ id, finYear }) => endPoints.getPrdBalByPrdId(id, finYear),
      refetchOnMountOrArgChange: true,
    }),
    getLineItemsByPrdId: builder.query({
      query: (id) => endPoints.getLineItemsByPrdId(id),
      refetchOnMountOrArgChange: true,
    }),
    getProductMasterDivById: builder.query({
      query: (id) => endPoints.getProductMasterDivById(id),
      refetchOnMountOrArgChange: true,
    }),
    getPrdOpByItemId: builder.query({
      query: ({ id, fin_year }) => endPoints.getPrdOpByItemId(id, fin_year),
      providesTags: ["prdop"],
    }),
    updateProductOpening: builder.mutation({
      query: (data) => ({
        url: endPoints.updateProductOpening,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["prdop"]),
    }),

    //------------------Currency Services------------------
    createCurrency: builder.mutation({
      query: (data) => ({
        url: endPoints.createCurrency,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["cur"]),
    }),
    updateCurrency: builder.mutation({
      query: (data) => ({
        url: endPoints.updateCurrency,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["cur"]),
    }),
    deleteCurrency: builder.mutation({
      query: (id) => ({
        url: endPoints.deleteCurrency(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["cur"]),
    }),
    getCurrency: builder.query({
      query: (args) => ({
        url: endPoints.getCurrency,
        params: args,
      }),
      providesTags: ["cur"],
    }),
    getCurrencyCbo: builder.query({
      query: (args) => ({
        url: endPoints.getCurrencyCbo,
        params: args,
      }),
    }),
  
  }),
});

export const {
  //------------------Store Service Hooks------------------
  useCreateStoreMutation,
  useUpdateStoreMutation,
  useDeleteStoreMutation,
  useGetStoreQuery,
  useGetStoreCboQuery,
  useLazyGetStoreCboQuery,
  useGetStoreByIdQuery,

  //------------------Uom Service Hooks------------------
  useCreateUOMMutation,
  useUpdateUOMMutation,
  useDeleteUOMMutation,
  useGetUOMQuery,
  useGetUOMCboQuery,
  useGetUOMByIdQuery,

  //------------------Color Service Hooks------------------
  useCreateColorMutation,
  useUpdateColorMutation,
  useDeleteColorMutation,
  useGetColorQuery,
  useGetColorCboQuery,
  useGetColorByIdQuery,
  //------------------Size Service Hooks------------------
  useCreateSizeMutation,
  useUpdateSizeMutation,
  useDeleteSizeMutation,
  useGetSizeQuery,
  useGetSizeCboQuery,
  useGetSizeByIdQuery,

  //------------------DDB Service Hooks------------------
  useCreateDDBMutation,
  useUpdateDDBMutation,
  useDeleteDDBMutation,
  useGetDDBQuery,
  useGetDDBCboQuery,
  useGetDDBByIdQuery,
  useGetDDBDivisionByIdQuery,

  //------------------Gst Cmdt Service Hooks------------------
  useCreateGstCmdtMutation,
  useUpdateGstCmdtMutation,
  useDeleteGstCmdtMutation,
  useGetGstCmdtQuery,
  useGetGstCmdtCboQuery,
  useGetGstCmdtByIdQuery,

  //------------------Cmp Grp Service Hooks------------------
  useCreateCmpGrpMutation,
  useUpdateCmpGrpMutation,
  useDeleteCmpGrpMutation,
  useGetCmpGrpQuery,
  useGetCmpGrpCboQuery,
  useGetCmpGrpByIdQuery,

  //------------------Component Service Hooks------------------
  useCreateComponentMutation,
  useUpdateComponentMutation,
  useDeleteComponentMutation,
  useGetComponentQuery,
  useGetComponentCboQuery,
  useGetComponentByIdQuery,

  //------------------Prd Grp Service Hooks------------------
  useCreatePrdGrpMutation,
  useUpdatePrdGrpMutation,
  useDeletePrdGrpMutation,
  useGetPrdGrpQuery,
  useGetPrdGrpCboQuery,
  useGetPrdGrpByIdQuery,

  //------------------Product Service Hooks------------------
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetProductQuery,
  useGetProductCboQuery,
  useGetLineItemsCboQuery,
  useLazyGetLineItemsCboQuery,
  useGetProductByIdQuery,
  useGetCmpByPrdIdQuery,
  useGetPrdBalByPrdIdQuery,
  useGetLineItemsByPrdIdQuery,
  useGetProductMasterDivByIdQuery,
  useGetPrdOpByItemIdQuery,
  useUpdateProductOpeningMutation,

  //------------------Currency Service Hooks------------------
  useCreateCurrencyMutation,
  useUpdateCurrencyMutation,
  useDeleteCurrencyMutation,
  useGetCurrencyQuery,
  useGetCurrencyCboQuery
} = ProductInfoApi;
export default ProductInfoApi;
