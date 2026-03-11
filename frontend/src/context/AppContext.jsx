import { createContext, useContext, useReducer, useCallback } from 'react';
import * as api from '../api/api';

const AppContext = createContext(null);

const initialState = {
  courses: [],
  tasks: [],
  planner: [],
  attendanceByCourse: {},
  loading: false,
  error: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_COURSES':
      return { ...state, courses: action.payload };
    case 'SET_TASKS':
      return { ...state, tasks: action.payload };
    case 'SET_PLANNER':
      return { ...state, planner: action.payload };
    case 'SET_ATTENDANCE':
      return { ...state, attendanceByCourse: { ...state.attendanceByCourse, ...action.payload } };
    case 'ADD_COURSE':
      return { ...state, courses: [...state.courses, action.payload] };
    case 'UPDATE_COURSE':
      return { ...state, courses: state.courses.map((c) => (c._id === action.payload._id ? action.payload : c)) };
    case 'REMOVE_COURSE':
      return { ...state, courses: state.courses.filter((c) => c._id !== action.payload) };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return { ...state, tasks: state.tasks.map((t) => (t._id === action.payload._id ? action.payload : t)) };
    case 'REMOVE_TASK':
      return { ...state, tasks: state.tasks.filter((t) => t._id !== action.payload) };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const fetchCourses = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.getCourses();
      dispatch({ type: 'SET_COURSES', payload: data?.data ?? data ?? [] });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.message || err.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.getTasks();
      dispatch({ type: 'SET_TASKS', payload: data?.data ?? data ?? [] });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.message || err.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const fetchPlanner = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.getPlanner();
      dispatch({ type: 'SET_PLANNER', payload: data?.data ?? data ?? [] });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.message || err.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const value = {
    ...state,
    fetchCourses,
    fetchTasks,
    fetchPlanner,
    dispatch,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
