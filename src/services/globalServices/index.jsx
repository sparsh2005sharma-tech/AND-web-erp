import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "../../utilities/endPoints";
import { commonBaseQuery } from "../commonBasequery";

const GlobalApi = createApi({
  reducerPath: "GlobalApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    generateEntryId: builder.mutation({
      query: (table) => ({
        url: endPoints.generateEntryId,
        method: "POST",
      }),
    }),
  }),
});

export const { useGenerateEntryIdMutation } = GlobalApi;
export default GlobalApi;
