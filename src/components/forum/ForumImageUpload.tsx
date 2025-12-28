import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ForumImageUploadProps {
    onImagesChanged: (urls: string[]) => void;
    maxImages?: number;
    existingImages?: string[];
    trigger?: React.ReactNode;
    showPreviews?: boolean;
}

export function ForumImageUpload({
    onImagesChanged,
    maxImages = 3,
    existingImages = [],
    trigger,
    showPreviews = true
}: ForumImageUploadProps) {
    const [uploading, setUploading] = useState(false);
    const [images, setImages] = useState<string[]>(existingImages);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        setImages(existingImages);
    }, [existingImages]);

    const processUpload = async (file: File) => {
        try {
            setUploading(true);
            const fileExt = file.name.split('.').pop();
            const fileName = `${crypto.randomUUID()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('forum-attachments')
                .upload(filePath, file);

            if (uploadError) {
                console.error("Supabase Upload Error:", uploadError);
                throw uploadError;
            }

            const { data } = supabase.storage
                .from('forum-attachments')
                .getPublicUrl(filePath);

            const newImages = [...images, data.publicUrl];
            setImages(newImages);
            onImagesChanged(newImages);

            toast({ title: "Berhasil", description: "Gambar berhasil diupload" });
        } catch (error: any) {
            console.error("Upload error:", error);
            toast({
                title: "Gagal Upload",
                description: error.message || "Terjadi kesalahan saat mengupload gambar",
                variant: "destructive"
            });
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            if (images.length >= maxImages) {
                toast({
                    title: "Batas Tercapai",
                    description: `Maksimal ${maxImages} gambar diperbolehkan`,
                    variant: "destructive"
                });
                return;
            }
            processUpload(e.target.files[0]);
        }
    };

    const removeImage = (indexToRemove: number) => {
        const newImages = images.filter((_, index) => index !== indexToRemove);
        setImages(newImages);
        onImagesChanged(newImages);
    };

    return (
        <div className="space-y-3">
            {showPreviews && (
                <div className="flex flex-wrap gap-2">
                    {images.map((url, index) => (
                        <div key={index} className="relative group rounded-md overflow-hidden border w-24 h-24 bg-muted">
                            <img
                                src={url}
                                alt={`Attachment ${index + 1}`}
                                className="w-full h-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-1 right-1 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {images.length < maxImages && (
                <div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={uploading}
                    />
                    {trigger ? (
                        <div onClick={() => !uploading && fileInputRef.current?.click()} className={uploading ? "opacity-50 pointer-events-none" : ""}>
                            {trigger}
                        </div>
                    ) : (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={uploading}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {uploading ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <ImagePlus className="w-4 h-4 mr-2" />
                            )}
                            {uploading ? "Uploading..." : "Tambah Gambar"}
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}
