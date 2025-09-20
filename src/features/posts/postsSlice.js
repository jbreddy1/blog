// src/features/posts/postsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Async thunks
export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async ({ page = 1, limit = 10 } = {}) => {
    const response = await api.get(`/posts?page=${page}&limit=${limit}`);
    return response.data;
  }
);

export const fetchPostBySlug = createAsyncThunk(
  'posts/fetchPostBySlug',
  async (slug) => {
    const response = await api.get(`/posts/${slug}`);
    return response.data;
  }
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (payload) => {
    const response = await api.post('/posts', payload);
    return response.data;
  }
);

export const updatePost = createAsyncThunk(
  'posts/updatePost',
  async ({ id, data }) => {
    const response = await api.patch(`/posts/${id}`, data);
    return response.data;
  }
);

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (id) => {
    await api.delete(`/posts/${id}`);
    return id;
  }
);

const initialState = {
  list: [],
  post: null,
  status: 'idle',
  error: null,
  creating: false
};

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    clearPost: (state) => {
      state.post = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // fetchPosts
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
        state.error = null;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      // fetchPostBySlug
      .addCase(fetchPostBySlug.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPostBySlug.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.post = action.payload;
        state.error = null;
      })
      .addCase(fetchPostBySlug.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      // createPost
      .addCase(createPost.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.creating = false;
        state.list.unshift(action.payload);
        state.error = null;
      })
      .addCase(createPost.rejected, (state, action) => {
        state.creating = false;
        state.error = action.error.message;
      })
      // updatePost
      .addCase(updatePost.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const index = state.list.findIndex(post => post.id === action.payload.id);
        if (index !== -1) {
          state.list[index] = action.payload;
        }
        if (state.post && state.post.id === action.payload.id) {
          state.post = action.payload;
        }
        state.error = null;
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      // deletePost
      .addCase(deletePost.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = state.list.filter(post => post.id !== action.payload);
        if (state.post && state.post.id === action.payload) {
          state.post = null;
        }
        state.error = null;
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  }
});

export const { clearPost, clearError } = postsSlice.actions;

// Selectors
export const selectAllPosts = (state) => state.posts.list;
export const selectPost = (state) => state.posts.post;

export default postsSlice.reducer;
