import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { localStorageKeys, eventListnerKeys } from "../utilities/constant";
import { getObj } from "../utilities/utils";

console.log(import.meta.env.VITE_API_URL, "API URL IS JASDF ");
export const commonBaseQuery =
  (customHeader = {}) =>
  async (args, api, extraOptions) => {
    console.log(args, "args is ");
    console.log(api, "api is ");

    const baseQuery = fetchBaseQuery({
      baseUrl: import.meta.env.VITE_API_URL,
      prepareHeaders: async (headers) => {
        const access_token =
          (await sessionStorage.getItem(localStorageKeys.access_token)) || "";
        console.log("ACCESS TOKEN IS JAKSJDFL A", access_token);

        if (access_token) {
          headers.set("Authorization", `Bearer ${access_token}`);
        }

        headers.set("Content-Type", "application/json");

        return headers;
      },
    });
    if (api.type === "query" && args.params) {
      args.params = getObj(args.params).obj;
    }
    // if (api.type === "query" && args.params) {
    //   const { div: { divisionId } = {}, fin_year } = api.getState().auth || {};
    //   args.params = {
    //     DivisionId: divisionId,
    //     FinYearId: fin_year,
    //     ...getObj(args.params).obj,
    //   };
    // }
    try {
      const result = await baseQuery(args, api, extraOptions);
      if (result.error && result.error.status === 401) {
        await sessionStorage.clear();

        setTimeout(() => {
          window.dispatchEvent(new CustomEvent(eventListnerKeys.TOKEN_EXPIRED));
        }, 500);
      }

      console.log(result, "query result is ");
      return result;
    } catch (error) {
      console.error("Error in commonBaseQuery:", error);
      throw error;
    }
  };
