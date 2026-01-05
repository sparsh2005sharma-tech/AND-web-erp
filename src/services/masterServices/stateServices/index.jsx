import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const StateApi = createApi({
  tagTypes: ["State"],
  reducerPath: "StateApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    createState: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createState,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["State"],
    }),
    updateState: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateState,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["State"],
    }),
    deleteState: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteState(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_,err)=> err ? []:["State"],
    }),
    getState: builder.query({
      query: (args) => {
        return {
          url: endPoints.getState,
          params: args,
        };
      },
      providesTags: ["State"],
    }),
    getStateCbo: builder.query({
      query: (args) => ({
        url: endPoints.getStateCbo,
        params: args,
      }),
    }),
    getStateById: builder.query({
      query: (id) => endPoints.getStateById(id),
    }),
  }),
});

export const {
  useCreateStateMutation,
  useUpdateStateMutation,
  useDeleteStateMutation,
  useGetStateQuery,
  useGetStateCboQuery,
  useGetStateByIdQuery,
} = StateApi;
export default StateApi;
