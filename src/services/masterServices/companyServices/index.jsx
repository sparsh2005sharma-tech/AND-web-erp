import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const CompanyApi = createApi({
  reducerPath: "CompanyApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    getCompany: builder.query({
      query: () => endPoints.getCompany,
    }),
    getCompanyCbo: builder.query({
      query: () => endPoints.getCompanyCbo,
    }),
  }),
});

export const { useGetCompanyQuery,useGetCompanyCboQuery } = CompanyApi;
export default CompanyApi;
