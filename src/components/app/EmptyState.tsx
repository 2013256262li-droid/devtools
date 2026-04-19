import { Search, Star, Clock, Package } from "lucide-react";

interface EmptyStateProps {
  type: "search" | "favorites" | "recent" | "tools";
  query?: string;
}

export function EmptyState({ type, query }: EmptyStateProps) {
  const configs = {
    search: {
      icon: Search,
      title: "No tools found",
      description: query
        ? `No tools match "${query}". Try a different search term.`
        : "No tools found. Try a different search term.",
    },
    favorites: {
      icon: Star,
      title: "No favorites yet",
      description: "Click the star icon on any tool to add it to favorites.",
    },
    recent: {
      icon: Clock,
      title: "No recent tools",
      description: "Tools you use will appear here for quick access.",
    },
    tools: {
      icon: Package,
      title: "No tools available",
      description: "There are no tools available at the moment.",
    },
  };

  const config = configs[type];
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
        <Icon className="w-6 h-6 text-muted-foreground" />
      </div>
      <h3 className="text-sm font-medium text-foreground mb-1">{config.title}</h3>
      <p className="text-xs text-muted-foreground max-w-xs">{config.description}</p>
    </div>
  );
}
