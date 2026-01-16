import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ForumCategory, ForumThread } from "@/types/forum";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Search } from "lucide-react";
import { CreateThreadDialog } from "@/components/forum/CreateThreadDialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { ForumSidebar } from "@/components/forum/ForumSidebar";
import { ThreadCard } from "@/components/forum/ThreadCard";

export default function ForumPage() {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const { toast } = useToast();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    // Fetch Categories
    const { data: categories = [] } = useQuery({
        queryKey: ["forum-categories"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("forum_categories")
                .select("*")
                .order("name");
            if (error) throw error;
            return data as ForumCategory[];
        },
    });

    // Fetch Threads
    const { data: threads = [], isLoading } = useQuery({
        queryKey: ["forum-threads", categoryFilter, search],
        queryFn: async () => {
            let query = supabase
                .from("forum_threads")
                .select(`
                    *,
                    category:forum_categories(*),
                    posts:forum_posts(count)
                `)
                .order("is_pinned", { ascending: false })
                .order("created_at", { ascending: false });

            if (categoryFilter !== "all") {
                query = query.eq("category_id", categoryFilter);
            }

            if (search) {
                query = query.ilike("title", `%${search}%`);
            }

            const { data, error } = await query;

            if (error) {
                console.error("Error fetching threads:", error);
                throw error;
            }

            if (!data) return [];

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return data.map((thread: any) => ({
                ...thread,
                reply_count: thread.posts?.[0]?.count || 0,
            })) as ForumThread[];
        },
    });

    // Delete Thread Mutation
    const deleteThread = useMutation({
        mutationFn: async (threadId: string) => {
            const { error } = await supabase
                .from("forum_threads")
                .delete()
                .eq("id", threadId);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["forum-threads"] });
            toast({ title: "Sukses", description: "Topik berhasil dihapus" });
        },
        onError: (error: Error) => {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        },
    });

    const getInitials = (email?: string) => email ? email.substring(0, 2).toUpperCase() : "U";

    const handleDeleteThread = (threadId: string) => {
        if (confirm("Apakah Anda yakin ingin menghapus topik ini?")) {
            deleteThread.mutate(threadId);
        }
    };

    return (
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-6 font-sans">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

                {/* Left Sidebar (Desktop) */}
                <div className="hidden md:block col-span-1">
                    <ForumSidebar
                        categories={categories}
                        selectedCategory={categoryFilter}
                        onSelectCategory={setCategoryFilter}
                        className="sticky top-20"
                    />
                </div>

                {/* Main Content Area */}
                <div className="col-span-1 md:col-span-3 space-y-6">

                    {/* Header + Quick Input */}
                    <Card className="bg-card w-full mb-6 border-none shadow-none bg-transparent">
                        <div className="flex flex-col gap-4">
                            {/* Mobile Filters would go here if needed, but keeping it simple for now */}

                            {/* Quick Input Row */}
                            <div className="flex gap-3 items-center bg-background border p-4 rounded-xl shadow-sm">
                                <Avatar className="h-10 w-10">
                                    <AvatarFallback>{getInitials(user?.email)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <CreateThreadDialog
                                        categories={categories}
                                        trigger={
                                            <button className="w-full text-left text-sm text-muted-foreground bg-muted/50 hover:bg-muted py-2.5 px-4 rounded-full transition-all">
                                                Mulai diskusi baru...
                                            </button>
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Search Bar - Full Width on Mobile, Inline on Desktop?? No, simplified search above list */}
                    <div className="relative mb-6">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Cari topik diskusi..."
                            className="pl-9 bg-background/50 backdrop-blur-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Threads List */}
                    {isLoading ? (
                        <div className="text-center py-10 text-muted-foreground animate-pulse">Memuat diskusi...</div>
                    ) : threads.length === 0 ? (
                        <Card className="bg-muted/30 border-dashed">
                            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                                <MessageSquare className="w-16 h-16 text-muted-foreground/30 mb-4" />
                                <h3 className="text-lg font-semibold text-foreground">Belum ada diskusi</h3>
                                <p className="text-muted-foreground mb-6 max-w-sm">
                                    Jadilah yang pertama memulai percakapan di kategori ini.
                                </p>
                                <CreateThreadDialog categories={categories} buttonRequest />
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {threads.map((thread) => (
                                <ThreadCard
                                    key={thread.id}
                                    thread={thread}
                                    onDelete={handleDeleteThread}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
