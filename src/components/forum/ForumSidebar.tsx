import { Button } from "@/components/ui/button";
import { ForumCategory } from "@/types/forum";
import { cn } from "@/lib/utils";
import { Hash, MessageSquare, Star, TrendingUp } from "lucide-react";

interface ForumSidebarProps {
    categories: ForumCategory[];
    selectedCategory: string;
    onSelectCategory: (categoryId: string) => void;
    className?: string;
}

export function ForumSidebar({ categories, selectedCategory, onSelectCategory, className }: ForumSidebarProps) {
    return (
        <div className={cn("space-y-4", className)}>
            <div className="space-y-1">
                <h3 className="px-4 text-sm font-semibold text-muted-foreground mb-2">Menu</h3>
                <Button
                    variant={selectedCategory === "all" ? "secondary" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => onSelectCategory("all")}
                >
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Semua Diskusi
                </Button>
                <Button
                    variant="ghost"
                    className="w-full justify-start text-muted-foreground"
                    disabled
                >
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Populer (Segera)
                </Button>
                <Button
                    variant="ghost"
                    className="w-full justify-start text-muted-foreground"
                    disabled
                >
                    <Star className="mr-2 h-4 w-4" />
                    Disimpan (Segera)
                </Button>
            </div>

            <div className="space-y-1 py-4">
                <h3 className="px-4 text-sm font-semibold text-muted-foreground mb-2">Kategori</h3>
                {categories.map((category) => (
                    <Button
                        key={category.id}
                        variant={selectedCategory === category.id ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        onClick={() => onSelectCategory(category.id)}
                    >
                        <Hash className="mr-2 h-4 w-4 text-muted-foreground" />
                        {category.name}
                    </Button>
                ))}
            </div>
        </div>
    );
}
