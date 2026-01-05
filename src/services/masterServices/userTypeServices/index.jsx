import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../../utilities/endPoints";
import { commonBaseQuery } from "../../commonBasequery";

const UserTypeApi = createApi({
  reducerPath: "UserTypeApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    getUserType: builder.query({
      query: () => endPoints.getUserType,
    }),
    getUserTypeCbo: builder.query({
      query: () => endPoints.getUserTypeCbo,
    }),
  }),
});

export const { useGetUserTypeQuery,useGetUserTypeCboQuery } = UserTypeApi;
export default UserTypeApi;
