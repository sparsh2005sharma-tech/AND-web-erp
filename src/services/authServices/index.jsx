import { createApi } from "@reduxjs/toolkit/query/react";
import endPoints from "@/utilities/endPoints";
import { commonBaseQuery } from "../commonBasequery";

const AuthApi = createApi({
  tagTypes: ["user"],
  reducerPath: "AuthApi",
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.login,
          method: "POST",
          body: data,
        };
      },
    }),
    createUser: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.createUser,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: ["user"],
    }),
    updateUser: builder.mutation({
      query: (data) => {
        return {
          url: endPoints.updateUser,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: ["user"],
    }),
    deleteUser: builder.mutation({
      query: (id) => {
        return {
          url: endPoints.deleteUser(id),
          method: "DELETE",
        };
      },
      invalidatesTags: ["user"],
    }),
    getUsers: builder.query({
      query: (args) => {
        return {
          url: endPoints.getUsers,
          params: args,
        };
      },
      providesTags: ["user"],
    }),
    getUserCbo: builder.query({
      query: (args) => ({
        url:endPoints.getUserCbo,
        params:args
      }),
      providesTags: ["user"],
    }),

  }),
});

export const {
  useLoginMutation,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetUsersQuery,
  useGetUserCboQuery,
} = AuthApi;
export default AuthApi;
