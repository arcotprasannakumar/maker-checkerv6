import axiosInstance from "./axios";

export async function loginApi(payload) {
  const response = await axiosInstance.post("auth/login/", payload);
  return response.data;
}

export async function registerApi(payload) {
  const response = await axiosInstance.post("auth/register/", payload);
  return response.data;
}

export async function getCurrentUserApi() {
  const response = await axiosInstance.get("auth/me/");
  return response.data;
}

export async function listUsersApi(params = {}) {
  const response = await axiosInstance.get("auth/users/", { params });
  return response.data;
}

export async function listCheckerOptionsApi() {
  const response = await axiosInstance.get("auth/checker-options/");
  return response.data;
}
