import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "@/utilities/endPoints";
import { commonBaseQuery } from "../commonBasequery";

const PurchaseApi = createApi({
  tagTypes: ["sup", "po"],
  reducerPath: "PurchaseApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    //-----------Supplier Price List Services-----------
    createSupPriceList: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createSupPriceList,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["sup"]),
    }),
    updateSupPriceList: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateSupPriceList,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["sup"]),
    }),
    deleteSupPriceList: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteSupPriceList(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["sup"]),
    }),
    getSupPriceList: builder.query({
      query: (args) => ({
        url: endPoints.getSupPriceList,
        params: args,
      }),
      providesTags: ["sup"],
    }),
    getSupPriceListById: builder.query({
      query: (id) => endPoints.getSupPriceListById(id),
      refetchOnMountOrArgChange: true,
    }),

    //-----------Purchase Order Services-----------
    createPurchaseOrder: builder.mutation({
      query: (data) => ({
        url: endPoints.createPurchaseOrder,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["po"]),
    }),
    updatePurchaseOrder: builder.mutation({
      query: (data) => ({
        url: endPoints.updatePurchaseOrder,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["po"]),
    }),
    deletePurchaseOrder: builder.mutation({
      query: (id) => ({
        url: endPoints.deletePurchaseOrder(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["po"]),
    }),
    getPurchaseOrder: builder.query({
      query: (args) => ({
        url: endPoints.getPurchaseOrder,
        params: args,
      }),
      providesTags: ["po"],
    }),
    getPurchaseOrderById: builder.query({
      query: (id) => endPoints.getPurchaseOrderById(id),
      refetchOnMountOrArgChange: true,
    }),
    getLastPurchaseOrder: builder.query({
      query: ({ot,dt}) => endPoints.getLastPurchaseOrder(ot,dt),
    }),
    getProductsForPOByAccId: builder.query({
      query: (id) => endPoints.getProductsForPOByAccId(id),
    }),
    getPOPrdItemsByPrdId: builder.query({
      query: ({accId,prdId}) => endPoints.getPOPrdItemsByPrdId(accId,prdId),
    }),
  }),
});

export const {
  //-----------Supplier Price List Service Hooks-----------
  useCreateSupPriceListMutation,
  useUpdateSupPriceListMutation,
  useDeleteSupPriceListMutation,
  useGetSupPriceListQuery,
  useGetSupPriceListByIdQuery,
  useLazyGetSupPriceListByIdQuery,

  //-----------Purchase Order Service Hooks-----------
  useCreatePurchaseOrderMutation,
  useUpdatePurchaseOrderMutation,
  useDeletePurchaseOrderMutation,
  useGetPurchaseOrderQuery,
  useGetPurchaseOrderByIdQuery,
  useGetLastPurchaseOrderQuery,
  useGetProductsForPOByAccIdQuery,
  useGetPOPrdItemsByPrdIdQuery
} = PurchaseApi;
export default PurchaseApi;
