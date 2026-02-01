export type SavedProblem = {
  id: number;
  category: string;
  subCategory: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | string;
  savedDate: string;
  tags: string[];
};

export type LikedPost = {
  id: number;
  type: 'board' | 'study';
  title: string;
  author?: string;
  date?: string;
  likes?: number;
  extra?: any;
};

const SAVED_KEY = 'dadap_saved_problems_v1';
const LIKED_KEY = 'dadap_liked_posts_v1';

export const getSavedProblems = (): SavedProblem[] => {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('getSavedProblems parse error', e);
    return [];
  }
};

export const saveSavedProblems = (items: SavedProblem[]) => {
  localStorage.setItem(SAVED_KEY, JSON.stringify(items));
  try {
    window.dispatchEvent(new CustomEvent('myPage:savedUpdated'));
  } catch {}
};

export const addSavedProblem = (item: SavedProblem) => {
  const list = getSavedProblems();
  if (!list.find(i => i.id === item.id)) {
    list.unshift(item);
    saveSavedProblems(list);
  }
};

export const removeSavedProblem = (id: number) => {
  const list = getSavedProblems().filter(i => i.id !== id);
  saveSavedProblems(list);
};

export const getLikedPosts = (): LikedPost[] => {
  try {
    const raw = localStorage.getItem(LIKED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('getLikedPosts parse error', e);
    return [];
  }
};

export const saveLikedPosts = (items: LikedPost[]) => {
  localStorage.setItem(LIKED_KEY, JSON.stringify(items));
  try {
    window.dispatchEvent(new CustomEvent('myPage:likedUpdated'));
  } catch {}
};

export const addLikedPost = (item: LikedPost) => {
  const list = getLikedPosts();
  if (!list.find(i => i.id === item.id && i.type === item.type)) {
    list.unshift(item);
    saveLikedPosts(list);
  }
};

export const removeLikedPost = (id: number, type?: 'board' | 'study') => {
  const list = getLikedPosts().filter(i => {
    if (type) return !(i.id === id && i.type === type);
    return i.id !== id;
  });
  saveLikedPosts(list);
};
