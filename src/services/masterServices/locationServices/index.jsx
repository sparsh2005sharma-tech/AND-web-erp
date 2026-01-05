import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const LocationApi = createApi({
  tagTypes: ["location"],
  reducerPath: "LocationApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    createLocation: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createLocation,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags:(_,err)=> err ? []: ["location"],
    }),
    updateLocation: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateLocation,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_,err)=> err ? []:["location"],
    }),
    deleteLocation: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteLocation(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_,err)=> err ? []:["location"],
    }),
    getLocation: builder.query({
      query: (args) => {
        return {
          url: endPoints.getLocation,
          params: args,
        };
      },
      providesTags: ["location"],
    }),
    getLocationCbo: builder.query({
      query: (args) => ({
        url: endPoints.getLocationCbo,
        params: args,
      }),
    }),
    getLocationById: builder.query({
      query: (id) => endPoints.getLocationById(id),
    }),
  }),
});

export const {
  useCreateLocationMutation,
  useUpdateLocationMutation,
  useDeleteLocationMutation,
  useGetLocationQuery,
  useGetLocationCboQuery,
  useGetLocationByIdQuery,
} = LocationApi;
export default LocationApi;
