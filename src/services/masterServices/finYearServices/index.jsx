import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const FinYearApi = createApi({
  reducerPath: "FinYearApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    getFinYear: builder.query({
      query: () => endPoints.getFinYear,
    }),
    getFinYearCbo: builder.query({
      query: () => endPoints.getFinYearCbo,
    }),
  }),
});

export const { useGetFinYearQuery,useGetFinYearCboQuery } = FinYearApi;
export default FinYearApi;
