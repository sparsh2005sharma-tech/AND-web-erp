import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const AreaApi = createApi({
  tagTypes: ["area"],
  reducerPath: "AreaApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    createArea: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createArea,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["area"],
    }),
    updateArea: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateArea,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["area"],
    }),
    deleteArea: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteArea(id),
          method: "DELETE",
        };
      },
      invalidatesTags:(_,err)=> err ? []: ["area"],
    }),
    getArea: builder.query({
      query: (args) => ({
        url: endPoints.getArea,
        params: args,
      }),
      providesTags: ["area"],
    }),
    getAreaCbo: builder.query({
      query: (args) => ({
        url:endPoints.getAreaCbo,
        params:args
      }),
    }),
    getAreaById: builder.query({
      query: (id) => endPoints.getAreaById(id),
    }),
  }),
});

export const {
  useCreateAreaMutation,
  useUpdateAreaMutation,
  useDeleteAreaMutation,
  useGetAreaQuery,
  useGetAreaCboQuery,
  useGetAreaByIdQuery,
} = AreaApi;
export default AreaApi;
