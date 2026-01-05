import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "@/utilities/endPoints";
import { commonBaseQuery } from "../commonBasequery";

const SalesApi = createApi({
  tagTypes: ["cpl"],
  reducerPath: "SalesApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    //-----------Customer Price List Services-----------
    createCustomerPriceList: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createCustomerPriceList,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["cpl"]),
    }),
    updateCustomerPriceList: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateCustomerPriceList,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["cpl"]),
    }),
    deleteCustomerPriceList: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteCustomerPriceList(id),
          method: "DELETE",
        };
      },
      invalidatesTags: (_, err) => (err ? [] : ["cpl"]),
    }),
    getCustomerPriceList: builder.query({
      query: (args) => ({
        url: endPoints.getCustomerPriceList,
        params: args,
      }),
      providesTags: ["cpl"],
    }),
    getCustomerPriceListById: builder.query({
      query: (id) => endPoints.getCustomerPriceListById(id),
      refetchOnMountOrArgChange: true,
    }),
  }),
});

export const {
  //-----------Customer Price List Service Hooks-----------
  useCreateCustomerPriceListMutation,
  useUpdateCustomerPriceListMutation,
  useDeleteCustomerPriceListMutation,
  useGetCustomerPriceListQuery,
  useGetCustomerPriceListByIdQuery,
  useLazyGetCustomerPriceListByIdQuery,
} = SalesApi;
export default SalesApi;
