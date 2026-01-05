import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const AccInfoApi = createApi({
  tagTypes: ["AccGrp","AccHead"],
  reducerPath: "AccInfoApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
//-----------Account Group Services-----------
    createAccGrp: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createAccGrp,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["AccGrp"],
    }),
    updateAccGrp: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateAccGrp,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["AccGrp"],
    }),
    deleteAccGrp: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteAccGrp(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_,err)=> err ? []:["AccGrp"],
    }),
    getAccGrp: builder.query({
      query: (args) => {
        return {
          url: endPoints.getAccGrp,
          params: args,
        };
      },
      providesTags: ["AccGrp"],
    }),
    getAccGrpCbo: builder.query({
      query: (args) => ({
        url: endPoints.getAccGrpCbo,
        params: args,
      }),
    }),
    getAccGrpById: builder.query({
      query: (id) => endPoints.getAccGrpById(id),
    }),

//-----------Account Head Services-----------
    createAccHead: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createAccHead,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["AccHead"],
    }),
    updateAccHead: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateAccHead,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["AccHead"],
    }),
    deleteAccHead: builder.mutation({
      query: ({id,finYear}) => {
        return {
          url: endPoints.deleteAccHead(id,finYear),
          method: "DELETE",
        };
      },
      invalidatesTags: (_,err)=> err ? []:["AccHead"],
    }),
    getAccHead: builder.query({
      query: (args) => {
        return {
          url: endPoints.getAccHead,
          params: args,
        };
      },
      providesTags: ["AccHead"],
    }),
    getAccHeadCbo: builder.query({
      query: (args) => ({
        url: endPoints.getAccHeadCbo,
        params: args,
      }),
    }),
    getAccHeadMsmeCbo: builder.query({
      query: () => endPoints.getAccHeadMsmeCbo,
    }),
    getAccHeadById: builder.query({
      query: (id) => endPoints.getAccHeadById(id),
    }),
    getAccHeadBalById: builder.query({
      query: ({id,finYear}) => endPoints.getAccHeadBalById(id,finYear),
    }),
    getAccHeadMasterDivById: builder.query({
      query: (id) => endPoints.getAccHeadMasterDivById(id),
    }),

  }),
});

export const {
  //-----------Account Group Service Hooks-----------
  useCreateAccGrpMutation,
  useUpdateAccGrpMutation,
  useDeleteAccGrpMutation,
  useGetAccGrpQuery,
  useGetAccGrpCboQuery,
  useGetAccGrpByIdQuery,

  //-----------Account Head Service Hooks-----------
  useCreateAccHeadMutation,
  useUpdateAccHeadMutation,
  useDeleteAccHeadMutation,
  useGetAccHeadQuery,
  useGetAccHeadCboQuery,
  useGetAccHeadMsmeCboQuery,
  useGetAccHeadByIdQuery,
  useGetAccHeadBalByIdQuery,
  useGetAccHeadMasterDivByIdQuery
} = AccInfoApi;
export default AccInfoApi;
