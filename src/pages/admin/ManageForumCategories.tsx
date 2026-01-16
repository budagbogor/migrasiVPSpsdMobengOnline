import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ForumCategory } from "@/types/forum";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Loader2, Search, MessageSquare } from "lucide-react";

interface ManageForumCategoriesProps {
    isEmbedded?: boolean;
}

export default function ManageForumCategories({ isEmbedded = false }: ManageForumCategoriesProps) {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<ForumCategory | null>(null);

    // Form State
    const [formName, setFormName] = useState("");
    const [formSlug, setFormSlug] = useState("");
    const [formDescription, setFormDescription] = useState("");
    const [formIcon, setFormIcon] = useState("MessageSquare");

    // Fetch Categories
    const { data: categories = [], isLoading } = useQuery({
        queryKey: ["forum-categories-admin"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("forum_categories")
                .select("*")
                .order("name");
            if (error) throw error;
            return data as ForumCategory[];
        },
    });

    // Mutations
    const createCategory = useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async (newCategory: any) => {
            const { error } = await supabase.from("forum_categories").insert(newCategory);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["forum-categories-admin"] });
            queryClient.invalidateQueries({ queryKey: ["forum-categories"] }); // For ForumPage
            toast({ title: "Sukses", description: "Kategori berhasil ditambahkan" });
            setIsAddOpen(false);
            resetForm();
        },
        onError: (error: Error) => {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        },
    });

    const updateCategory = useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async (updates: any) => {
            const { error } = await supabase
                .from("forum_categories")
                // @ts-ignore
                .update(updates)
                .eq("id", selectedCategory?.id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["forum-categories-admin"] });
            queryClient.invalidateQueries({ queryKey: ["forum-categories"] });
            toast({ title: "Sukses", description: "Kategori berhasil diperbarui" });
            setIsEditOpen(false);
            resetForm();
        },
        onError: (error: Error) => {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        },
    });

    const deleteCategory = useMutation({
        mutationFn: async () => {
            const { error } = await supabase
                .from("forum_categories")
                .delete()
                .eq("id", selectedCategory?.id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["forum-categories-admin"] });
            queryClient.invalidateQueries({ queryKey: ["forum-categories"] });
            toast({ title: "Sukses", description: "Kategori berhasil dihapus" });
            setIsDeleteOpen(false);
            setSelectedCategory(null);
        },
        onError: (error: Error) => {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        },
    });

    // Helpers
    const resetForm = () => {
        setFormName("");
        setFormSlug("");
        setFormDescription("");
        setFormIcon("MessageSquare");
        setSelectedCategory(null);
    };

    const generateSlug = (name: string) => {
        return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormName(e.target.value);
        if (!isEditOpen) {
            setFormSlug(generateSlug(e.target.value));
        }
    };

    const handleSave = () => {
        if (!formName || !formSlug) {
            toast({ title: "Error", description: "Nama dan Slug wajib diisi", variant: "destructive" });
            return;
        }

        const payload = {
            name: formName,
            slug: formSlug,
            description: formDescription,
            icon: formIcon,
        };

        if (isEditOpen) {
            updateCategory.mutate(payload);
        } else {
            createCategory.mutate(payload);
        }
    };

    const openEdit = (cat: ForumCategory) => {
        setSelectedCategory(cat);
        setFormName(cat.name);
        setFormSlug(cat.slug);
        setFormDescription(cat.description || "");
        setFormIcon(cat.icon || "MessageSquare");
        setIsEditOpen(true);
    };

    const filteredCategories = categories.filter(cat =>
        cat.name.toLowerCase().includes(search.toLowerCase()) ||
        cat.slug.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-4">
            {!isEmbedded && (
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">Kelola Kategori Forum</h2>
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Cari kategori..."
                        className="pl-8"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <Button onClick={() => { resetForm(); setIsAddOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Tambah Kategori
                </Button>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nama</TableHead>
                            <TableHead>Slug</TableHead>
                            <TableHead>Deskripsi</TableHead>
                            <TableHead>Icon</TableHead>
                            <TableHead className="w-[100px]">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">
                                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                                </TableCell>
                            </TableRow>
                        ) : filteredCategories.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    Tidak ada kategori ditemukan
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredCategories.map((cat) => (
                                <TableRow key={cat.id}>
                                    <TableCell className="font-medium">{cat.name}</TableCell>
                                    <TableCell className="text-muted-foreground font-mono text-xs">{cat.slug}</TableCell>
                                    <TableCell className="max-w-[300px] truncate" title={cat.description}>{cat.description || "-"}</TableCell>
                                    <TableCell><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{cat.icon}</code></TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(cat)}>
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => { setSelectedCategory(cat); setIsDeleteOpen(true); }}>
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Dialog Add/Edit */}
            <Dialog open={isAddOpen || isEditOpen} onOpenChange={(open) => { if (!open) { setIsAddOpen(false); setIsEditOpen(false); } }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isEditOpen ? "Edit Kategori" : "Tambah Kategori"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nama</Label>
                            <Input value={formName} onChange={handleNameChange} placeholder="Contoh: Info Revisi" />
                        </div>
                        <div className="space-y-2">
                            <Label>Slug (URL Friendly)</Label>
                            <Input value={formSlug} onChange={(e) => setFormSlug(e.target.value)} placeholder="contoh: info-revisi" />
                        </div>
                        <div className="space-y-2">
                            <Label>Deskripsi</Label>
                            <Textarea value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder="Deskripsi singkat kategori..." />
                        </div>
                        <div className="space-y-2">
                            <Label>Icon (Lucide React Name)</Label>
                            <Input value={formIcon} onChange={(e) => setFormIcon(e.target.value)} placeholder="Contoh: FileText, Wrench, Hammer" />
                            <p className="text-xs text-muted-foreground">Gunakan nama icon dari Lucide React.</p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }}>Batal</Button>
                        <Button onClick={handleSave} disabled={createCategory.isPending || updateCategory.isPending}>
                            {createCategory.isPending || updateCategory.isPending ? "Menyimpan..." : "Simpan"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog Delete */}
            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Kategori?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus kategori "{selectedCategory?.name}"?
                            Semua topik diskusi di dalam kategori ini juga akan terhapus.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteCategory.mutate()} className="bg-destructive hover:bg-destructive/90">
                            {deleteCategory.isPending ? "Menghapus..." : "Hapus"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
