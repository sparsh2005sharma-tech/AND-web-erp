import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "@/utilities/endPoints";
import { commonBaseQuery } from "../commonBasequery";

const InOutApi = createApi({
  tagTypes: ["gn", "iw"],
  reducerPath: "InOutApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    //-----------Gate Entry Services-----------
    createGateEntry: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createGateEntry,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["gn"]),
    }),
    updateGateEntry: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateGateEntry,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["gn"]),
    }),
    deleteGateEntry: builder.mutation({
      query: (id) => ({
        url: endPoints.deleteGateEntry(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["gn"]),
    }),
    getGateEntry: builder.query({
      query: (args) => ({
        url: endPoints.getGateEntry,
        params: args,
      }),
      providesTags: ["gn"],
    }),
    getLastEntryByDocDateNStore: builder.query({
      query: ({ dt, store }) =>
        endPoints.getLastEntryByDocDateNStore(dt, store),
      refetchOnMountOrArgChange: true,
    }),
    getGateEntryCbo: builder.query({
      query: (args) => ({
        url: endPoints.getGateEntryCbo,
        params: args,
      }),
    }),

    //-----------Inward Services-----------
    createInward: builder.mutation({
      query: (data) => ({
        url: endPoints.createInward,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["iw"]),
    }),
    updateInward: builder.mutation({
      query: (data) => ({
        url: endPoints.updateInward,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_, err) => (err ? [] : ["iw"]),
    }),
    deleteInward: builder.mutation({
      query: (id) => ({
        url: endPoints.deleteInward(id),
        method: "DELETE",
      }),
      invalidatesTags: (_, err) => (err ? [] : ["iw"]),
    }),
    getInward: builder.query({
      query: (args) => ({
        url: endPoints.getInward,
        params: args,
      }),
      providesTags: ["iw"],
    }),
    getInwardById: builder.query({
      query: (id) => endPoints.getInwardById(id),
    }),
    getLastInwardByDocDateNStore: builder.query({
      query: ({ dt, store }) =>
        endPoints.getLastInwardByDocDateNStore(dt, store),
    }),
    getInwardPOByAccId: builder.query({
      query: ({ id, dt }) => endPoints.getInwardPOByAccId(id, dt),
    }),
    getInwardPOProdByStoreNPoId: builder.query({
      query: ({ store, po }) =>
        endPoints.getInwardPOProdByStoreNPoId(store, po),
    }),
    getInwardPOProdItemsByPoNProdId: builder.query({
      query: ({ po, prod }) =>
        endPoints.getInwardPOProdItemsByPoNProdId(po, prod),
    }),
  }),
});

export const {
  //-----------Gate Entry Service Hooks-----------
  useCreateGateEntryMutation,
  useUpdateGateEntryMutation,
  useDeleteGateEntryMutation,
  useGetGateEntryQuery,
  useGetLastEntryByDocDateNStoreQuery,
  useGetGateEntryCboQuery,

  //-----------Inward Service Hooks-----------
  useCreateInwardMutation,
  useUpdateInwardMutation,
  useDeleteInwardMutation,
  useGetInwardQuery,
  useGetInwardByIdQuery,
  useGetLastInwardByDocDateNStoreQuery,
  useGetInwardPOByAccIdQuery,
  useGetInwardPOProdByStoreNPoIdQuery,
  useGetInwardPOProdItemsByPoNProdIdQuery,
} = InOutApi;
export default InOutApi;
