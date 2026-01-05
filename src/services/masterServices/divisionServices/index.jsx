import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const DivisionApi = createApi({
  tagTypes: ["div"],
  reducerPath: "DivisionApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    createDivision: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createDivision,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags:(_,err)=> err ? []: ["div"],
    }),
    updateDivision: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateDivision,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags:(_,err)=> err ? []: ["div"],
    }),
    deleteDivision: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteDivision(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_,err)=> err ? []:["div"],
    }),
    getDivision: builder.query({
      query: (args) => ({
        url: endPoints.getDivision,
        params: args,
      }),
      providesTags: ["div"],
    }),
    getDivisionCbo: builder.query({
      query: (args) => ({
        url: endPoints.getDivisionCbo,
        params: args,
      }),
    }),
  }),
});

export const {
  useCreateDivisionMutation,
  useUpdateDivisionMutation,
  useDeleteDivisionMutation,
  useGetDivisionQuery,
  useGetDivisionCboQuery,
} = DivisionApi;
export default DivisionApi;
