import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Post } from '../post/services/postsApi';

interface PostsState {
  posts: Post[];
  likedPosts: Set<string>;
}

const initialState: PostsState = {
  posts: [],
  likedPosts: new Set(),
};

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setPosts: (state, action: PayloadAction<Post[]>) => {
      state.posts = action.payload;
    },
    addPost: (state, action: PayloadAction<Post>) => {
      state.posts.unshift(action.payload);
    },
    toggleLike: (state, action: PayloadAction<string>) => {
      const postId = action.payload;
      const likedArray = Array.from(state.likedPosts);
      
      if (likedArray.includes(postId)) {
        state.likedPosts = new Set(likedArray.filter(id => id !== postId));
      } else {
        state.likedPosts = new Set([...likedArray, postId]);
      }
    },
    updatePost: (state, action: PayloadAction<Post>) => {
      const index = state.posts.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.posts[index] = action.payload;
      }
    },
  },
});

export const { setPosts, addPost, toggleLike, updatePost } = postsSlice.actions;
export default postsSlice.reducer;
