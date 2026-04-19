import { useState, useEffect, useMemo, useCallback } from "react";
import { searchTools } from "@/utils/tool-search";
import { toast } from "sonner";
import {
  ALL_TOOLS,
  TOOL_BY_ID,
  CATEGORIES,
  type ToolDefinition,
  type ToolId,
} from "@/app/toolRegistry";

const MAX_FAVORITES = 5;
const MAX_RECENT_TOOLS = 6;

const FAVORITES_STORAGE_KEY = "devtools-favorites";
const RECENT_TOOLS_STORAGE_KEY = "devtools-recent-tools";
const EXPANDED_CATEGORIES_STORAGE_KEY = "devtools-expanded-categories";

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) || typeof parsed === "object") {
        return parsed as T;
      }
    }
  } catch (error) {
    console.error(`Failed to load ${key} from storage:`, error);
  }
  return defaultValue;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to save ${key} to storage:`, error);
  }
}

function getDefaultExpandedCategories(): string[] {
  if (CATEGORIES.length > 0) {
    return [CATEGORIES[0].name];
  }
  return [];
}

export function useToolsManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentToolIds, setRecentToolIds] = useState<string[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(getDefaultExpandedCategories());
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const loadedFavorites = loadFromStorage<string[]>(FAVORITES_STORAGE_KEY, []);
    const loadedRecentTools = loadFromStorage<string[]>(RECENT_TOOLS_STORAGE_KEY, []);
    const loadedExpandedCategories = loadFromStorage<string[]>(
      EXPANDED_CATEGORIES_STORAGE_KEY,
      null
    );

    const finalExpandedCategories =
      loadedExpandedCategories && loadedExpandedCategories.length > 0
        ? loadedExpandedCategories
        : getDefaultExpandedCategories();

    setFavorites(loadedFavorites);
    setRecentToolIds(loadedRecentTools);
    setExpandedCategories(finalExpandedCategories);
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      saveToStorage(FAVORITES_STORAGE_KEY, favorites);
    }
  }, [favorites, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      saveToStorage(RECENT_TOOLS_STORAGE_KEY, recentToolIds);
    }
  }, [recentToolIds, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      saveToStorage(EXPANDED_CATEGORIES_STORAGE_KEY, expandedCategories);
    }
  }, [expandedCategories, isInitialized]);

  const favoriteTools = useMemo(() => {
    return favorites
      .map((id) => TOOL_BY_ID.get(id as ToolId))
      .filter((tool): tool is ToolDefinition => Boolean(tool));
  }, [favorites]);

  const recentTools = useMemo(() => {
    return recentToolIds
      .map((id) => TOOL_BY_ID.get(id as ToolId))
      .filter((tool): tool is ToolDefinition => Boolean(tool));
  }, [recentToolIds]);

  const filteredTools = useMemo(() => {
    if (!searchQuery.trim()) {
      return ALL_TOOLS;
    }
    return searchTools(ALL_TOOLS, searchQuery);
  }, [searchQuery]);

  const quickAccessTools = useMemo(() => {
    const hiddenToolIds = new Set([...recentToolIds, ...favorites]);
    return ALL_TOOLS.filter((tool) => !hiddenToolIds.has(tool.id)).slice(0, MAX_RECENT_TOOLS);
  }, [favorites, recentToolIds]);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const isFavorited = prev.includes(toolId);
      if (isFavorited) {
        return prev.filter((id) => id !== toolId);
      } else {
        if (prev.length >= MAX_FAVORITES) {
          toast.error(`Maximum ${MAX_FAVORITES} favorites allowed. Remove one first.`);
          return prev;
        }
        return [...prev, toolId];
      }
    });
  }, []);

  const addToRecentTools = useCallback((toolId: string) => {
    setRecentToolIds((prev) =>
      [toolId, ...prev.filter((id) => id !== toolId)].slice(0, MAX_RECENT_TOOLS)
    );
  }, []);

  const toggleCategory = useCallback((categoryName: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((c) => c !== categoryName)
        : [...prev, categoryName]
    );
  }, []);

  const isFavorite = useCallback(
    (toolId: string) => favorites.includes(toolId),
    [favorites]
  );

  const clearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    clearSearch,
    favorites,
    favoriteTools,
    recentToolIds,
    recentTools,
    expandedCategories,
    filteredTools,
    quickAccessTools,
    toggleFavorite,
    addToRecentTools,
    toggleCategory,
    isFavorite,
    isInitialized,
    MAX_FAVORITES,
    MAX_RECENT_TOOLS,
  };
}

export type ToolsManager = ReturnType<typeof useToolsManager>;
