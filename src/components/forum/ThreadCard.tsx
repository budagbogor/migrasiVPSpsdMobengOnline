import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ForumThread } from "@/types/forum";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import { Eye, MessageCircle, MessageSquare, MoreHorizontal, Pin, Share2, ThumbsUp, Trash2 } from "lucide-react"; // Import Icons
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ThreadCardProps {
    thread: ForumThread;
    onDelete?: (threadId: string) => void;
}

export function ThreadCard({ thread, onDelete }: ThreadCardProps) {
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();
    const getInitials = (email?: string) => email ? email.substring(0, 2).toUpperCase() : "U";

    const isAuthor = user?.id === thread.author_id;
    const canDelete = isAuthor || isAdmin;

    return (
        <Card className="hover:border-primary/50 transition-colors group">
            <CardContent className="p-6">
                {/* Header: Author & Meta */}
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border">
                            <AvatarFallback>{getInitials("User")}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm">User</span>
                                {thread.is_pinned && (
                                    <Badge variant="secondary" className="h-5 px-1.5 text-[10px] gap-0.5">
                                        <Pin className="w-3 h-3" /> Pinned
                                    </Badge>
                                )}
                            </div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                                <span>{formatDistanceToNow(new Date(thread.created_at), { addSuffix: true, locale: id })}</span>
                                <span>•</span>
                                <span className="font-medium text-primary/80">{thread.category?.name}</span>
                            </div>
                        </div>
                    </div>

                    {canDelete && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground hover:text-foreground">
                                    <MoreHorizontal className="w-4 h-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                    className="text-destructive focus:text-destructive cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete?.(thread.id);
                                    }}
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Hapus Diskusi
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>

                {/* Content */}
                <div className="mb-4 pl-[52px]">
                    <Link to={`/forum/${thread.id}`} className="block group-hover:text-primary transition-colors">
                        <h3 className="font-bold text-lg mb-1 leading-snug">{thread.title}</h3>
                    </Link>
                    <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
                        {thread.content}
                    </p>
                </div>

                {/* Footer / Action Bar */}
                <div className="flex items-center justify-between pl-[52px]">
                    <div className="flex gap-4 text-muted-foreground text-sm">
                        <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-default">
                            <Eye className="w-4 h-4" />
                            <span>{thread.view_count || 0}</span>
                        </div>
                        <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-default">
                            <MessageCircle className="w-4 h-4" />
                            <span>{thread.reply_count || 0}</span>
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-2 rounded-full"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate(`/forum/${thread.id}`);
                        }}
                    >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Beri Komentar
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
