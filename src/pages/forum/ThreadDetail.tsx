import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ForumThread, ForumPost } from "@/types/forum";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Clock, MessageSquare, Send, Trash2, ImagePlus, X } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { id } from "date-fns/locale";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { ForumImageUpload } from "@/components/forum/ForumImageUpload";

export default function ThreadDetailPage() {
    const { threadId } = useParams();
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [replyContent, setReplyContent] = useState("");
    const [attachments, setAttachments] = useState<string[]>([]);

    const [isReplying, setIsReplying] = useState(false);

    console.log("ThreadDetail mounted, threadId:", threadId);

    const { data: thread, isLoading: threadLoading } = useQuery({
        queryKey: ["forum-thread", threadId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("forum_threads")
                .select(`
                    *,
                    category:forum_categories(*)
                `)
                .eq("id", threadId)
                .single();
            if (error) throw error;
            return data as ForumThread;
        },
    });

    const { data: posts = [], isLoading: postsLoading } = useQuery({
        queryKey: ["forum-posts", threadId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("forum_posts")
                .select(`
                    *
                `)
                .eq("thread_id", threadId)
                .order("created_at", { ascending: true });
            if (error) throw error;
            return data as ForumPost[];
        },
    });

    const createPost = useMutation({
        mutationFn: async ({ content, attachments }: { content: string, attachments: string[] }) => {
            if (!user) throw new Error("Unauthorized");
            const { error } = await supabase.from("forum_posts").insert({
                thread_id: threadId,
                content,
                author_id: user.id,
                attachments: attachments
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } as any);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["forum-posts", threadId] });
            queryClient.invalidateQueries({ queryKey: ["forum-threads"] }); // Update reply count
            setReplyContent("");
            setAttachments([]);
            setIsReplying(false); // Collapse form
            toast({ title: "Balasan terkirim" });
        },
        onError: (err) => {
            toast({ title: "Gagal mengirim balasan", description: err.message, variant: "destructive" });
        },
    });

    const deletePost = useMutation({
        mutationFn: async (postId: string) => {
            const { error } = await supabase.from("forum_posts").delete().eq("id", postId);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["forum-posts", threadId] });
            queryClient.invalidateQueries({ queryKey: ["forum-threads"] });
            toast({ title: "Balasan dihapus" });
        },
        onError: (err: Error) => {
            toast({ title: "Gagal menghapus", description: err.message, variant: "destructive" });
        }
    });

    const handleDeletePost = (postId: string) => {
        if (confirm("Hapus balasan ini?")) {
            deletePost.mutate(postId);
        }
    };

    const deleteThread = async () => {
        if (!confirm("Apakah Anda yakin ingin menghapus diskusi ini?")) return;
        const { error } = await supabase.from("forum_threads").delete().eq("id", threadId);
        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Diskusi dihapus" });
            navigate("/forum");
        }
    };

    if (threadLoading) return <div className="p-8 text-center">Loading topic...</div>;
    if (!thread) return <div className="p-8 text-center">Topik tidak ditemukan</div>;

    const getInitials = (email?: string) => email ? email.substring(0, 2).toUpperCase() : "U";

    // Helper to check admin status - simplistic check, ideally use a hook if roles are complex
    // Assuming useAuth provides isAdmin boolean or similar.
    // The previous code had `user.id === thread.author_id` check but didn't explicitly check admin for posts UI yet.
    // We'll use the same logic: isAuthor || isAdmin (conceptually).
    // Let's verify if `useAuth` provides `isAdmin`. In `ForumPage` it did. Here we only destructured `user`.
    // We should get `isAdmin` or check roles.

    return (
        <div className="space-y-6 max-w-4xl mx-auto pb-48">
            <Button variant="ghost" className="mb-4 pl-0" onClick={() => navigate("/forum")}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Forum
            </Button>

            {/* Main Thread */}
            <Card className="border-l-4 border-l-primary">
                <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 mb-2">
                                <Badge variant="secondary">{thread.category?.name}</Badge>
                                <span className="text-xs text-muted-foreground">
                                    {format(new Date(thread.created_at), "dd MMM yyyy, HH:mm", { locale: id })}
                                </span>
                            </div>
                            <CardTitle className="text-2xl">{thread.title}</CardTitle>
                        </div>
                        {user?.id === thread.author_id && (
                            <Button variant="ghost" size="icon" onClick={deleteThread}>
                                <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap">
                        {thread.content}
                    </div>

                    {thread.attachments && thread.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                            {thread.attachments.map((url, idx) => (
                                <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="block w-full max-w-xs group relative">
                                    <img
                                        src={url}
                                        alt={`Attachment ${idx + 1}`}
                                        className="rounded-lg border bg-muted w-full object-cover max-h-80"
                                    />
                                </a>
                            ))}
                        </div>
                    )}

                    <Separator className="my-4" />

                    <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                            <AvatarFallback>{getInitials("User")}</AvatarFallback>
                        </Avatar>
                        <div className="text-sm">
                            <p className="font-medium">User</p>
                            <p className="text-xs text-muted-foreground">Author</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Replies */}
            <div className="space-y-4 mt-8">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    {posts.length} Balasan
                </h3>

                {posts.map((post) => (
                    <Card key={post.id} className="bg-muted/30 group">
                        <CardContent className="pt-6">
                            <div className="flex gap-4">
                                <Avatar className="w-8 h-8 mt-1">
                                    <AvatarFallback>U</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-sm">User</span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: id })}
                                        </span>
                                    </div>
                                    <div className="text-sm whitespace-pre-wrap">
                                        {post.content}
                                    </div>
                                    {post.attachments && post.attachments.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {post.attachments.map((url, idx) => (
                                                <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="block w-24 h-24 relative">
                                                    <img
                                                        src={url}
                                                        alt={`Attachment ${idx + 1}`}
                                                        className="rounded-md border bg-muted w-full h-full object-cover"
                                                    />
                                                </a>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {(user?.id === post.author_id || isAdmin) && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => handleDeletePost(post.id)}
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {posts.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground italic">
                        Belum ada balasan. Jadilah yang pertama menanggapi!
                    </div>
                )}
            </div>

            {/* Reply Form */}
            {/* Sticky Reply Form */}
            <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-3 z-50 shadow-up">
                <div className="max-w-4xl mx-auto">
                    {!isReplying ? (
                        <Button
                            variant="outline"
                            className="w-full justify-start text-muted-foreground bg-muted/50 hover:bg-muted"
                            onClick={() => setIsReplying(true)}
                        >
                            Tulis balasan...
                        </Button>
                    ) : (
                        <>
                            {/* Manual Image Previews */}
                            {attachments.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3 px-1">
                                    {attachments.map((url, index) => (
                                        <div key={index} className="relative group rounded-md overflow-hidden border w-16 h-16 bg-muted">
                                            <img
                                                src={url}
                                                alt={`Attachment ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setAttachments(attachments.filter((_, i) => i !== index))}
                                                className="absolute top-1 right-1 bg-black/50 hover:bg-black/70 text-white rounded-full p-0.5"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex items-end gap-2">
                                <ForumImageUpload
                                    onImagesChanged={setAttachments}
                                    existingImages={attachments}
                                    maxImages={3}
                                    showPreviews={false}
                                    trigger={
                                        <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-primary">
                                            <ImagePlus className="w-5 h-5" />
                                        </Button>
                                    }
                                />

                                <div className="flex-1 relative">
                                    <Textarea
                                        placeholder="Tulis balasan..."
                                        value={replyContent}
                                        onChange={(e) => setReplyContent(e.target.value)}
                                        className="min-h-[44px] max-h-[120px] py-3 resize-none w-full border-muted-foreground/20 focus-visible:ring-1 pr-8"
                                        rows={1}
                                        autoFocus
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-1 right-1 h-6 w-6 text-muted-foreground hover:text-destructive"
                                        onClick={() => setIsReplying(false)}
                                    >
                                        <X className="w-3 h-3" />
                                    </Button>
                                </div>

                                <Button
                                    onClick={() => createPost.mutate({ content: replyContent, attachments })}
                                    disabled={(!replyContent.trim() && attachments.length === 0) || createPost.isPending}
                                    className="shrink-0"
                                    size="icon"
                                >
                                    <Send className="w-4 h-4" />
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
