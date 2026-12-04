import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, ApiError, type Diary, type Draft } from "./api";
import { signedOut, type AuthState } from "./authSlice";
import { clearToken } from "./session";

export type DiaryOp =
  | { method: "GET" }
  | { method: "POST"; draft: Draft }
  | { method: "PUT"; id: number; draft: Draft }
  | { method: "DELETE"; id: number };

export type DiaryState = {
  items: Diary[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  requestId: string | null;
};

const initialState: DiaryState = {
  items: [],
  status: "idle",
  error: null,
  requestId: null,
};

/**
 * Satu thunk untuk semua operasi diary.
 * Mutasi (POST/PUT/DELETE) selalu diikuti GET ulang agar daftar sinkron dengan server.
 */
export const runDiary = createAsyncThunk<
  Diary[],
  DiaryOp,
  { state: { auth: AuthState }; rejectValue: string }
>("diary/run", async (op, { getState, dispatch, rejectWithValue }) => {
  const token = getState().auth.token;
  try {
    if (op.method === "POST") {
      await api<Diary>("/api/diaries", "POST", op.draft, token);
    } else if (op.method === "PUT") {
      await api<Diary>(`/api/diaries/${op.id}`, "PUT", op.draft, token);
    } else if (op.method === "DELETE") {
      await api<void>(`/api/diaries/${op.id}`, "DELETE", undefined, token);
    }
    return await api<Diary[]>("/api/diaries", "GET", undefined, token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      await clearToken();
      dispatch(signedOut());
      return rejectWithValue("Sesi berakhir, silakan login kembali");
    }
    return rejectWithValue(err instanceof Error ? err.message : "Terjadi kesalahan");
  }
});

const diarySlice = createSlice({
  name: "diary",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(runDiary.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(runDiary.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return; // respons usang
        state.status = "succeeded";
        state.items = action.payload;
        state.requestId = null;
      })
      .addCase(runDiary.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "failed";
        state.error = action.payload ?? action.error.message ?? "Terjadi kesalahan";
        state.requestId = null;
      })
      .addCase(signedOut, () => initialState);
  },
});

export default diarySlice.reducer;
