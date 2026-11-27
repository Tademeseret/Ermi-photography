"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Upload,
  Trash2,
  Star,
  Plus,
  Play,
  Edit2,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  Globe,
  HardDrive,
  Link,
  Film,
  Image as ImageIcon,
  Eye,
  Loader2,
  FilePlus2,
  Layers,
  Maximize2,
  Scan,
  Smartphone,
  Monitor,
  Square,
  SlidersHorizontal,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

interface MediaItem {
  id: string;
  url: string;
  publicId: string;
  type: "PHOTO" | "VIDEO";
  category: string;
  featured: boolean;
  caption?: string;
  captionEn?: string;
  captionAm?: string;
  width?: number;
  height?: number;
  fit?: "cover" | "contain";
  position?: "top" | "center" | "bottom";
  aspect?: "portrait" | "landscape" | "square" | "auto";
  images?: string[];
}

interface SelectedFileItem {
  id: string;
  file: File;
  previewUrl: string;
  type: "PHOTO" | "VIDEO";
  category?: string;
  captionEn?: string;
  captionAm?: string;
  position?: "top" | "center" | "bottom";
  fit?: "cover" | "contain";
}

export default function AdminMediaManager() {
  const { t, getCategoryLabel, getLocalizedField, language } = useLanguage();
  const isAm = language === "am";
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  // Display & Framing controls
  const [globalAspect, setGlobalAspect] = useState<"portrait" | "landscape" | "square" | "contain">("portrait");
  const [globalPosition, setGlobalPosition] = useState<"top" | "center">("top");

  // New Media Form Modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadSource, setUploadSource] = useState<"file" | "url">("file");
  const [selectedFiles, setSelectedFiles] = useState<SelectedFileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newUrl, setNewUrl] = useState("");
  const [newType, setNewType] = useState<"PHOTO" | "VIDEO">("PHOTO");
  const [newCategory, setNewCategory] = useState("STUDIO_PORTRAITS");
  const [newCaptionEn, setNewCaptionEn] = useState("");
  const [newCaptionAm, setNewCaptionAm] = useState("");
  const [newFeatured, setNewFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");

  // Full-screen / quick preview modal
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const [previewSubIdx, setPreviewSubIdx] = useState(0);
  const [cardPhotoIndexes, setCardPhotoIndexes] = useState<Record<string, number>>({});

  // Edit Caption & Framing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCaptionEn, setEditCaptionEn] = useState("");
  const [editCaptionAm, setEditCaptionAm] = useState("");
  const [editPosition, setEditPosition] = useState<"top" | "center" | "bottom">("top");
  const [editFit, setEditFit] = useState<"cover" | "contain">("cover");
  const [editCategory, setEditCategory] = useState<string>("WEDDINGS");
  const [editImages, setEditImages] = useState<string[]>([]);
  const [newPhotoUrlInput, setNewPhotoUrlInput] = useState("");
  const [isUploadingToEdit, setIsUploadingToEdit] = useState(false);
  const [isSavingCaption, setIsSavingCaption] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Grouping Mode for Upload (Solves scattered photos for single person/event)
  const [uploadGroupingMode, setUploadGroupingMode] = useState<"album" | "separate">("album");

  // Selection & Merge Mode for already scattered photos
  const [selectedForMerge, setSelectedForMerge] = useState<string[]>([]);
  const [isMerging, setIsMerging] = useState(false);

  const fetchMedia = () => {
    setLoading(true);
    fetch("/api/media", {
      headers: { "x-admin-token": "studio_admin_valid_token_2026" },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setMediaList(data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Ensure active admin session on mount
    fetch("/api/auth/session").catch(() => {});
    fetchMedia();
  }, []);

  // Cleanup blob preview URLs on unmount
  useEffect(() => {
    return () => {
      selectedFiles.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, [selectedFiles]);

  const handleAddFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const newItems: SelectedFileItem[] = [];

    for (const file of incoming) {
      const mime = file.type || "";
      const isVideo =
        mime.startsWith("video/") ||
        /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(file.name);
      const isImage =
        mime.startsWith("image/") ||
        /\.(jpg|jpeg|png|webp|gif|svg|avif|bmp)$/i.test(file.name);

      if (!isVideo && !isImage) {
        continue;
      }

      if (file.size > 100 * 1024 * 1024) {
        alert(`"${file.name}" exceeds 100MB limit and was skipped.`);
        continue;
      }

      // Check if duplicate in already selected files
      const duplicate = selectedFiles.some(
        (sf) => sf.file.name === file.name && sf.file.size === file.size
      );
      if (duplicate) continue;

      const previewUrl = URL.createObjectURL(file);
      const fileType: "PHOTO" | "VIDEO" = isVideo ? "VIDEO" : "PHOTO";

      newItems.push({
        id: `sf-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        previewUrl,
        type: fileType,
        category: fileType === "VIDEO" ? "VIDEOS" : newCategory,
        position: "top",
        fit: "cover",
      });
    }

    if (newItems.length > 0) {
      setSelectedFiles((prev) => [...prev, ...newItems]);
    }
  };

  const handleRemoveFile = (id: string) => {
    setSelectedFiles((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleClearAllFiles = () => {
    selectedFiles.forEach((item) => {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
    });
    setSelectedFiles([]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  const handleResetModalState = () => {
    setShowUploadModal(false);
    setNewUrl("");
    handleClearAllFiles();
    setNewCaptionEn("");
    setNewCaptionAm("");
    setNewFeatured(false);
    setNewType("PHOTO");
    setNewCategory("STUDIO_PORTRAITS");
    setUploadSource("file");
    setUploadProgressText("");
  };

  const handleCreateMedia = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadSource === "file") {
      if (selectedFiles.length === 0) {
        alert(t("admin.fileRequired", "Please choose at least one photo or video file from your computer."));
        return;
      }

      setSubmitting(true);
      setUploadProgressText(t("admin.uploading", "Uploading files..."));

      try {
        const formData = new FormData();
        selectedFiles.forEach((sf) => {
          formData.append("files", sf.file);
        });

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          headers: {
            "x-admin-token": "studio_admin_valid_token_2026",
          },
          body: formData,
        });

        if (!uploadRes.ok) {
          const errData = await uploadRes.json().catch(() => ({}));
          throw new Error(errData.error || t("admin.uploadFailed", "Failed to upload file."));
        }

        const uploadData = await uploadRes.json();
        const uploadedList = uploadData.files || [uploadData];

        setUploadProgressText(t("admin.saving", "Saving media items..."));

        if (uploadGroupingMode === "album" && uploadedList.length > 0) {
          // Grouping Method: Bundles photos into 1 Frame with multi-photo carousel slider
          const photoUploads = uploadedList.filter((u: any, idx: number) => {
            const matched = selectedFiles[idx];
            return (u.type || matched?.type) !== "VIDEO";
          });
          const videoUploads = uploadedList.filter((u: any, idx: number) => {
            const matched = selectedFiles[idx];
            return (u.type || matched?.type) === "VIDEO";
          });

          if (photoUploads.length > 0) {
            const primary = photoUploads[0];
            const allPhotoUrls = photoUploads.map((u: any) => u.url);

            const primaryItemPayload = {
              url: primary.url,
              publicId: primary.publicId,
              type: "PHOTO",
              category: newCategory,
              caption: newCaptionEn || newCaptionAm || undefined,
              captionEn: newCaptionEn || undefined,
              captionAm: newCaptionAm || undefined,
              featured: newFeatured,
              width: primary.width || 720,
              height: primary.height || 1080,
              position: "top",
              fit: "cover",
              aspect: "portrait",
            };

            const createRes = await fetch("/api/media", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-admin-token": "studio_admin_valid_token_2026",
              },
              body: JSON.stringify(primaryItemPayload),
            });

            if (createRes.ok) {
              const createdItem = await createRes.json();
              await fetch(`/api/media/${createdItem.id}`, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "x-admin-token": "studio_admin_valid_token_2026",
                },
                body: JSON.stringify({
                  images: allPhotoUrls,
                  url: allPhotoUrls[0],
                }),
              });
            }
          }

          if (videoUploads.length > 0) {
            const videoPayloads = videoUploads.map((u: any) => ({
              url: u.url,
              publicId: u.publicId,
              type: "VIDEO",
              category: "VIDEOS",
              caption: newCaptionEn || newCaptionAm || undefined,
              captionEn: newCaptionEn || undefined,
              captionAm: newCaptionAm || undefined,
              featured: newFeatured,
            }));

            await fetch("/api/media", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-admin-token": "studio_admin_valid_token_2026",
              },
              body: JSON.stringify(videoPayloads.length === 1 ? videoPayloads[0] : videoPayloads),
            });
          }

          handleResetModalState();
          fetchMedia();
        } else {
          // Separate frames for each photo
          const mediaPayload = uploadedList.map((uploaded: any, idx: number) => {
            const matchedOriginal = selectedFiles[idx];
            const itemType = uploaded.type || matchedOriginal?.type || "PHOTO";
            const itemCategory =
              matchedOriginal?.category || (itemType === "VIDEO" ? "VIDEOS" : newCategory);

            return {
              url: uploaded.url,
              publicId: uploaded.publicId,
              type: itemType,
              category: itemCategory,
              caption: matchedOriginal?.captionEn || newCaptionEn || matchedOriginal?.captionAm || newCaptionAm || undefined,
              captionEn: matchedOriginal?.captionEn || newCaptionEn || undefined,
              captionAm: matchedOriginal?.captionAm || newCaptionAm || undefined,
              featured: newFeatured,
              width: uploaded.width || matchedOriginal?.file ? 720 : undefined,
              height: uploaded.height || matchedOriginal?.file ? 1080 : undefined,
              position: uploaded.position || "top",
              fit: matchedOriginal?.fit || "cover",
              aspect: uploaded.aspect || "portrait",
            };
          });

          const res = await fetch("/api/media", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-admin-token": "studio_admin_valid_token_2026",
            },
            body: JSON.stringify(mediaPayload),
          });

          if (res.ok) {
            handleResetModalState();
            fetchMedia();
          } else {
            alert(t("admin.uploadFailed", "Failed to save media items."));
          }
        }
      } catch (err: any) {
        alert(err.message || t("admin.uploadFailed", "Failed to upload files."));
      } finally {
        setSubmitting(false);
        setUploadProgressText("");
      }
    } else {
      // URL mode (supports single or multiple URLs line by line)
      const rawUrls = newUrl
        .split(/[\n,]+/)
        .map((u) => u.trim())
        .filter(Boolean);

      if (rawUrls.length === 0) {
        alert(t("admin.urlRequired", "Please enter at least one valid media URL."));
        return;
      }

      setSubmitting(true);
      try {
        if (uploadGroupingMode === "album" && rawUrls.length > 1 && newType !== "VIDEO") {
          // Group URLs into 1 Frame
          const firstUrl = rawUrls[0];
          const createRes = await fetch("/api/media", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-admin-token": "studio_admin_valid_token_2026",
            },
            body: JSON.stringify({
              url: firstUrl,
              publicId: `url_${Date.now()}_0`,
              type: "PHOTO",
              category: newCategory,
              caption: newCaptionEn || newCaptionAm || undefined,
              captionEn: newCaptionEn || undefined,
              captionAm: newCaptionAm || undefined,
              featured: newFeatured,
              position: "top",
              fit: "cover",
            }),
          });

          if (createRes.ok) {
            const created = await createRes.json();
            await fetch(`/api/media/${created.id}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "x-admin-token": "studio_admin_valid_token_2026",
              },
              body: JSON.stringify({
                images: rawUrls,
                url: rawUrls[0],
              }),
            });
            handleResetModalState();
            fetchMedia();
          } else {
            alert(t("admin.uploadFailed", "Failed to save media items."));
          }
        } else {
          const mediaPayload = rawUrls.map((url, idx) => {
            const isVideo =
              /\.(mp4|webm|mov|mkv|avi|m4v)(\?.*)?$/i.test(url) || newType === "VIDEO";
            return {
              url,
              publicId: `url_${Date.now()}_${idx}`,
              type: isVideo ? "VIDEO" : "PHOTO",
              category: isVideo ? "VIDEOS" : newCategory,
              caption: newCaptionEn || newCaptionAm || undefined,
              captionEn: newCaptionEn || undefined,
              captionAm: newCaptionAm || undefined,
              featured: newFeatured,
              position: "top",
              fit: "cover",
            };
          });

          const res = await fetch("/api/media", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-admin-token": "studio_admin_valid_token_2026",
            },
            body: JSON.stringify(mediaPayload.length === 1 ? mediaPayload[0] : mediaPayload),
          });

          if (res.ok) {
            handleResetModalState();
            fetchMedia();
          } else {
            alert(t("admin.uploadFailed", "Failed to save media items."));
          }
        }
      } catch {
        alert("Error creating media item(s).");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleToggleFeatured = async (item: MediaItem) => {
    try {
      const res = await fetch(`/api/media/${item.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": "studio_admin_valid_token_2026",
        },
        body: JSON.stringify({ featured: !item.featured }),
      });
      if (res.ok) fetchMedia();
    } catch {
      alert("Error updating item.");
    }
  };

  /**
   * 1-Click Quick Framing Toggle directly on the card
   * Cycles: Top Focus -> Full Contain (No Crop) -> Center Focus
   */
  const handleToggleItemFraming = async (item: MediaItem) => {
    const curPos = item.position || "top";
    const curFit = item.fit || "cover";

    let nextPos: "top" | "center" | "bottom" = "top";
    let nextFit: "cover" | "contain" = "cover";

    if (curFit === "cover" && curPos === "top") {
      nextFit = "contain";
      nextPos = "center";
    } else if (curFit === "contain") {
      nextFit = "cover";
      nextPos = "center";
    } else {
      nextFit = "cover";
      nextPos = "top";
    }

    try {
      const res = await fetch(`/api/media/${item.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": "studio_admin_valid_token_2026",
        },
        body: JSON.stringify({ position: nextPos, fit: nextFit }),
      });
      if (res.ok) fetchMedia();
    } catch {
      // Ignore
    }
  };

  const handleAddPhotoToEdit = () => {
    const trimmed = newPhotoUrlInput.trim();
    if (trimmed) {
      setEditImages((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
      setNewPhotoUrlInput("");
    } else {
      // If user clicks Add without entering a URL, open the computer file picker!
      editFileInputRef.current?.click();
    }
  };

  const handleUploadFilesToEdit = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(f.name)
    );
    if (incoming.length === 0) return;

    setIsUploadingToEdit(true);
    try {
      const formData = new FormData();
      incoming.forEach((file) => formData.append("files", file));

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "x-admin-token": "studio_admin_valid_token_2026",
        },
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      const files = data.files || [data];
      const newUrls = files.map((f: any) => f.url).filter(Boolean);

      if (newUrls.length > 0) {
        setEditImages((prev) => {
          const combined = [...prev];
          for (const u of newUrls) {
            if (!combined.includes(u)) combined.push(u);
          }
          return combined;
        });
      }
    } catch (err: any) {
      alert(err.message || "Failed to upload photo(s) to this frame.");
    } finally {
      setIsUploadingToEdit(false);
    }
  };

  const handleMergeSelected = async () => {
    if (selectedForMerge.length < 2) {
      alert("Please select at least 2 photos to merge into 1 frame.");
      return;
    }

    if (!confirm(`Merge these ${selectedForMerge.length} photos into 1 single frame (album)?`)) {
      return;
    }

    setIsMerging(true);
    try {
      const targetId = selectedForMerge[0];
      const otherIds = selectedForMerge.slice(1);

      // Collect all photo urls from selected items
      const selectedItems = mediaList.filter((m) => selectedForMerge.includes(m.id));
      const allUrls: string[] = [];
      for (const item of selectedItems) {
        if (item.images && item.images.length > 0) {
          for (const u of item.images) {
            if (u && !allUrls.includes(u)) allUrls.push(u);
          }
        } else if (item.url && !allUrls.includes(item.url)) {
          allUrls.push(item.url);
        }
      }

      // Update primary item with all photos
      const patchRes = await fetch(`/api/media/${targetId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": "studio_admin_valid_token_2026",
        },
        body: JSON.stringify({
          images: allUrls,
          url: allUrls[0],
        }),
      });

      if (patchRes.ok) {
        // Delete the other merged items
        for (const oid of otherIds) {
          await fetch(`/api/media/${oid}`, {
            method: "DELETE",
            headers: {
              "x-admin-token": "studio_admin_valid_token_2026",
            },
          }).catch(() => {});
        }
        setSelectedForMerge([]);
        fetchMedia();
      } else {
        alert("Failed to merge photos.");
      }
    } catch {
      alert("Error merging photos.");
    } finally {
      setIsMerging(false);
    }
  };

  const handleSaveCaption = async (id: string) => {
    setIsSavingCaption(true);
    try {
      const res = await fetch(`/api/media/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": "studio_admin_valid_token_2026",
        },
        body: JSON.stringify({
          caption: editCaptionEn || editCaptionAm,
          captionEn: editCaptionEn,
          captionAm: editCaptionAm,
          position: editPosition,
          fit: editFit,
          category: editCategory,
          images: editImages.length > 0 ? editImages : undefined,
          url: editImages.length > 0 ? editImages[0] : undefined,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        fetchMedia();
      } else {
        alert("Failed to save changes.");
      }
    } catch {
      alert("Error updating caption.");
    } finally {
      setIsSavingCaption(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this media item?")) return;
    try {
      const res = await fetch(`/api/media/${id}`, {
        method: "DELETE",
        headers: {
          "x-admin-token": "studio_admin_valid_token_2026",
        },
      });
      if (res.ok) fetchMedia();
    } catch {
      alert("Error deleting item.");
    }
  };

  const filteredList =
    filterCategory === "ALL"
      ? mediaList
      : mediaList.filter((m) => m.category === filterCategory);

  const photoCount = selectedFiles.filter((f) => f.type === "PHOTO").length;
  const videoCount = selectedFiles.filter((f) => f.type === "VIDEO").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-900 dark:text-blue-300 font-[family-name:var(--font-display)]">
            {t("admin.mediaManager")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("admin.mediaSubtitle")}
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white hover:bg-blue-700 transition shadow-md shadow-blue-600/20 shrink-0"
        >
          <Plus size={18} />
          {t("admin.uploadNewMedia")}
        </button>
      </div>

      {/* Controls & Filter Bar */}
      <div className="space-y-4 border-b border-slate-200 dark:border-zinc-800 pb-5">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none max-w-full">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-2 flex items-center gap-1 font-bold tracking-wider uppercase shrink-0">
            <Filter size={14} className="text-blue-600 dark:text-blue-400" /> {t("admin.category")}:
          </span>
          {[
            "ALL",
            "WEDDINGS",
            "BIRTHDAYS",
            "STUDIO_PORTRAITS",
            "GRADUATION",
            "ENGAGEMENT_PREWEDDING",
            "MATERNITY_BABY",
            "FAMILY",
            "COMMERCIAL_EVENTS",
            "TRADITIONAL_CULTURAL",
            "FASHION_MODEL",
            "VIDEOS",
          ].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold border transition shrink-0 whitespace-nowrap ${
                filterCategory === cat
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 shadow-sm"
                  : "bg-slate-50 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-700 hover:text-blue-900 dark:hover:text-white"
              }`}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
        </div>

        {/* Display & Framing Toolbar (Solves the frame fit / heads cutoff issue) */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-100/80 dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 text-xs">
          {/* Frame Aspect Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 shrink-0">
              <SlidersHorizontal size={14} className="text-blue-600 dark:text-blue-400" />
              {t("admin.galleryView", "Framing & Display")}:
            </span>

            <div className="inline-flex rounded-xl p-0.5 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
              <button
                type="button"
                onClick={() => setGlobalAspect("portrait")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                  globalAspect === "portrait"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-white"
                }`}
                title="Best for vertical portraits, weddings, and full-body photos"
              >
                <Smartphone size={13} />
                {t("admin.framePortrait", "Portrait (3:4)")}
              </button>

              <button
                type="button"
                onClick={() => setGlobalAspect("landscape")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                  globalAspect === "landscape"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-white"
                }`}
                title="Best for horizontal photos and group events"
              >
                <Monitor size={13} />
                {t("admin.frameLandscape", "Landscape (4:3)")}
              </button>

              <button
                type="button"
                onClick={() => setGlobalAspect("square")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                  globalAspect === "square"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-white"
                }`}
                title="Square Instagram-style frame"
              >
                <Square size={13} />
                {t("admin.frameSquare", "Square (1:1)")}
              </button>

              <button
                type="button"
                onClick={() => setGlobalAspect("contain")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                  globalAspect === "contain"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-white"
                }`}
                title="Shows 100% of every photo with zero cropping"
              >
                <Maximize2 size={13} />
                {t("admin.fitContain", "Show Full Photo (No Crop)")}
              </button>
            </div>
          </div>

          {/* Quick Focus Alignment */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-zinc-400 shrink-0 font-medium">
              {t("admin.focusPosition", "Focus")}:
            </span>
            <div className="inline-flex rounded-xl p-0.5 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
              <button
                type="button"
                onClick={() => setGlobalPosition("top")}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  globalPosition === "top"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-white"
                }`}
                title="Keeps heads, faces, and veils perfectly in frame"
              >
                {t("admin.focusTop", "Top (Faces / Heads)")}
              </button>
              <button
                type="button"
                onClick={() => setGlobalPosition("center")}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  globalPosition === "center"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-white"
                }`}
              >
                {t("admin.focusCenter", "Center")}
              </button>
            </div>
          </div>
        </div>

        {/* Floating/Toolbar Merge Action Bar (For combining already scattered photos into 1 frame) */}
        {selectedForMerge.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Layers size={16} />
              <span>
                {selectedForMerge.length}{" "}
                {isAm
                  ? "ፎቶዎች ወደ አንድ ፍሬም ለማዋሃድ ተመርጠዋል"
                  : "photos selected to merge into 1 frame"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMergeSelected}
                disabled={isMerging}
                className="px-4 py-1.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold transition shadow-sm inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
              >
                {isMerging ? <Loader2 size={13} className="animate-spin" /> : <Layers size={13} />}
                <span>{isAm ? "ወደ አንድ ፍሬም አዋህድ" : "Merge into 1 Frame"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedForMerge([])}
                disabled={isMerging}
                className="px-3 py-1.5 rounded-xl bg-blue-700/80 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                {isAm ? "ሰርዝ" : "Cancel"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="animate-spin text-blue-600" size={20} />
          {t("admin.uploading")}
        </div>
      ) : filteredList.length === 0 ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800">
          {t("portfolio.noMediaFound")}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredList.map((item) => {
            // Determine active framing for this specific item
            const itemAspect = item.aspect || globalAspect;
            const itemFit = item.fit || (globalAspect === "contain" ? "contain" : "cover");
            const itemPos = item.position || globalPosition;

            const itemPhotos = item.images && item.images.length > 0 ? item.images : [item.url];
            const currentCardPhotoIdx = cardPhotoIndexes[item.id] || 0;
            const cardPhotoUrl = itemPhotos[currentCardPhotoIdx] || item.url;

            const cardAspectClass =
              globalAspect === "portrait"
                ? "aspect-[3/4]"
                : globalAspect === "landscape"
                ? "aspect-[4/3]"
                : globalAspect === "square"
                ? "aspect-square"
                : "aspect-[3/4] sm:aspect-[4/3]";

            const imgPosClass =
              itemPos === "center"
                ? "object-center"
                : itemPos === "bottom"
                ? "object-bottom"
                : "object-top";

            const imgFitClass = itemFit === "contain" ? "object-contain bg-zinc-950/90" : "object-cover";

            return (
              <div
                key={item.id}
                className="group relative rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                {/* Media Image / Video Container */}
                <div
                  onClick={() => setPreviewItem(item)}
                  className={`relative ${cardAspectClass} bg-slate-100 dark:bg-zinc-800 overflow-hidden cursor-pointer transition-all duration-300`}
                >
                  {item.type === "VIDEO" ? (
                    <div className="relative h-full w-full">
                      <video src={item.url} className={`h-full w-full ${imgFitClass} ${imgPosClass}`} />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/50 transition">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Play className="text-white fill-white ml-0.5" size={24} />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="relative h-full w-full">
                      <Image
                        src={cardPhotoUrl}
                        alt={item.captionEn || item.caption || "Studio photo"}
                        fill
                        unoptimized
                        className={`${imgFitClass} ${imgPosClass} transition-transform duration-500 group-hover:scale-105`}
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                        <div className="w-10 h-10 rounded-full bg-white/30 backdrop-blur flex items-center justify-center text-white">
                          <Eye size={20} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Multi-Photo Carousel Buttons in Admin Card */}
                  {itemPhotos.length > 1 && item.type !== "VIDEO" && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous photo"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCardPhotoIndexes((p) => ({
                            ...p,
                            [item.id]: (currentCardPhotoIdx - 1 + itemPhotos.length) % itemPhotos.length,
                          }));
                        }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/90 shadow-md transition-transform hover:scale-110"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next photo"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCardPhotoIndexes((p) => ({
                            ...p,
                            [item.id]: (currentCardPhotoIdx + 1) % itemPhotos.length,
                          }));
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/90 shadow-md transition-transform hover:scale-110"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </>
                  )}

                  {/* Category Badge, Selection Checkbox & Multi-photo Pill */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
                    {/* Checkbox to select for merging */}
                    {item.type !== "VIDEO" && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedForMerge((prev) =>
                            prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
                          );
                        }}
                        title={
                          selectedForMerge.includes(item.id)
                            ? (isAm ? "ምርጫውን አንሳ" : "Deselect photo")
                            : (isAm ? "አንድ ላይ ለማዋሃድ ምረጥ" : "Select photo to merge into 1 frame")
                        }
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition shadow-md backdrop-blur-sm ${
                          selectedForMerge.includes(item.id)
                            ? "bg-blue-600 text-white ring-2 ring-white scale-110"
                            : "bg-black/55 text-white/90 hover:bg-black/80 hover:scale-105"
                        }`}
                      >
                        {selectedForMerge.includes(item.id) ? (
                          <Check size={14} strokeWidth={3} />
                        ) : (
                          <Layers size={13} />
                        )}
                      </button>
                    )}
                    <span className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur text-blue-700 dark:text-blue-400 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-slate-200 dark:border-zinc-700 shadow-sm">
                      {getCategoryLabel(item.category)}
                    </span>
                    {itemPhotos.length > 1 && (
                      <span className="bg-black/75 backdrop-blur text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20 shadow-sm flex items-center gap-1">
                        <Layers size={10} className="text-blue-400" />
                        <span>{currentCardPhotoIdx + 1}/{itemPhotos.length}</span>
                      </span>
                    )}
                  </div>

                  {/* Top Right Action Buttons */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                    {/* 1-Click Framing Switcher: Top Focus -> Contain -> Center */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleItemFraming(item);
                      }}
                      title={`${t("admin.toggleFraming", "Toggle Framing")}: Current is ${itemFit === "contain" ? "Full Photo" : itemPos}`}
                      className="p-2 rounded-full backdrop-blur bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200 hover:text-blue-600 hover:bg-white dark:hover:bg-zinc-800 transition shadow-sm"
                    >
                      {itemFit === "contain" ? (
                        <Maximize2 size={15} className="text-emerald-600 dark:text-emerald-400" />
                      ) : itemPos === "top" ? (
                        <Scan size={15} className="text-blue-600 dark:text-blue-400" />
                      ) : (
                        <SlidersHorizontal size={15} />
                      )}
                    </button>

                    {/* Star Featured Toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFeatured(item);
                      }}
                      title={item.featured ? t("admin.unmarkFeatured") : t("admin.markFeatured")}
                      className={`p-2 rounded-full backdrop-blur transition shadow-sm ${
                        item.featured
                          ? "bg-amber-400 text-white"
                          : "bg-white/80 dark:bg-zinc-800/80 text-slate-500 dark:text-zinc-300 hover:text-amber-500 hover:bg-white dark:hover:bg-zinc-800"
                      }`}
                    >
                      <Star size={15} className={item.featured ? "fill-white" : ""} />
                    </button>
                  </div>

                  {/* Quick Framing Badge Indicator */}
                  <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur text-white/90 text-[9px] font-semibold px-2 py-0.5 rounded-md">
                    {itemFit === "contain" ? "Full (Contain)" : itemPos === "top" ? "Top Focus" : "Center"}
                  </span>
                </div>

                {/* Caption & Controls Area */}
                <div className="p-4 space-y-3">
                  {editingId === item.id ? (
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">{t("admin.captionEn")}</label>
                        <input
                          type="text"
                          placeholder={t("admin.captionEn")}
                          value={editCaptionEn}
                          onChange={(e) => setEditCaptionEn(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">{t("admin.captionAm")}</label>
                        <input
                          type="text"
                          placeholder={t("admin.captionAm")}
                          value={editCaptionAm}
                          onChange={(e) => setEditCaptionAm(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 font-serif"
                        />
                      </div>

                      {/* Category, Framing & Focus Selectors in Edit */}
                      <div className="space-y-2 pt-1">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                            {t("admin.category")}
                          </label>
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1.5 text-[11px] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                          >
                            <option value="WEDDINGS">{getCategoryLabel("WEDDINGS")}</option>
                            <option value="BIRTHDAYS">{getCategoryLabel("BIRTHDAYS")}</option>
                            <option value="STUDIO_PORTRAITS">{getCategoryLabel("STUDIO_PORTRAITS")}</option>
                            <option value="GRADUATION">{getCategoryLabel("GRADUATION")}</option>
                            <option value="ENGAGEMENT_PREWEDDING">{getCategoryLabel("ENGAGEMENT_PREWEDDING")}</option>
                            <option value="MATERNITY_BABY">{getCategoryLabel("MATERNITY_BABY")}</option>
                            <option value="FAMILY">{getCategoryLabel("FAMILY")}</option>
                            <option value="COMMERCIAL_EVENTS">{getCategoryLabel("COMMERCIAL_EVENTS")}</option>
                            <option value="TRADITIONAL_CULTURAL">{getCategoryLabel("TRADITIONAL_CULTURAL")}</option>
                            <option value="FASHION_MODEL">{getCategoryLabel("FASHION_MODEL")}</option>
                            <option value="VIDEOS">{getCategoryLabel("VIDEOS")}</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                              {t("admin.focusPosition", "Focus")}
                            </label>
                            <select
                              value={editPosition}
                              onChange={(e) => setEditPosition(e.target.value as "top" | "center" | "bottom")}
                              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1.5 text-[11px] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                            >
                              <option value="top">{t("admin.focusTop", "Top (Faces)")}</option>
                              <option value="center">{t("admin.focusCenter", "Center")}</option>
                              <option value="bottom">{t("admin.focusBottom", "Bottom")}</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                              {t("admin.fitMode", "Fit")}
                            </label>
                            <select
                              value={editFit}
                              onChange={(e) => setEditFit(e.target.value as "cover" | "contain")}
                              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1.5 text-[11px] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                            >
                              <option value="cover">{t("admin.fitCover", "Fill Frame")}</option>
                              <option value="contain">{t("admin.fitContain", "Fit All")}</option>
                            </select>
                          </div>
                        </div>

                        {/* Photo Set Manager for this Person */}
                        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                          {/* Hidden file input for uploading photos directly into this frame */}
                          <input
                            ref={editFileInputRef}
                            type="file"
                            multiple
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                handleUploadFilesToEdit(e.target.files);
                              }
                              e.target.value = "";
                            }}
                          />

                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                              <Layers size={12} className="text-blue-500" />
                              <span>Photos in this Frame ({editImages.length})</span>
                            </label>
                            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                              {editImages.length > 1 ? "Multi-photo album" : "Single photo"}
                            </span>
                          </div>

                          {/* Thumbnail Strip */}
                          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1.5 bg-slate-50 dark:bg-zinc-800/50 rounded-xl border border-slate-200 dark:border-zinc-700">
                            {editImages.map((imgUrl, imgIdx) => (
                              <div
                                key={imgIdx}
                                className="relative group/thumb w-12 h-12 rounded-lg overflow-hidden border border-slate-300 dark:border-zinc-700 shrink-0 bg-black/40"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={imgUrl} alt={`Photo ${imgIdx + 1}`} className="w-full h-full object-cover object-top" />
                                <span className="absolute bottom-0 left-0 bg-black/70 text-white text-[9px] font-bold px-1 rounded-tr">
                                  #{imgIdx + 1}
                                </span>
                                {editImages.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => setEditImages((prev) => prev.filter((_, idx) => idx !== imgIdx))}
                                    className="absolute top-0 right-0 bg-red-600 text-white rounded-bl p-0.5 hover:bg-red-700 transition"
                                    title="Remove photo from frame"
                                  >
                                    <X size={11} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* Direct Actions: 1) Upload from Computer, 2) Paste URL */}
                          <div className="space-y-1.5 pt-0.5">
                            {/* Upload from Computer Button */}
                            <button
                              type="button"
                              disabled={isUploadingToEdit}
                              onClick={() => editFileInputRef.current?.click()}
                              className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                            >
                              {isUploadingToEdit ? (
                                <>
                                  <Loader2 size={14} className="animate-spin text-blue-600" />
                                  <span>{isAm ? "ፎቶ በመጫን ላይ..." : "Uploading photo(s)..."}</span>
                                </>
                              ) : (
                                <>
                                  <Upload size={14} />
                                  <span>{isAm ? "+ ፎቶ ከኮምፒውተር / ስልክ ጫን" : "+ Upload Photo from Computer"}</span>
                                </>
                              )}
                            </button>

                            {/* Or Paste URL & Click Add */}
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                placeholder={isAm ? "ወይም የፎቶ ሊንክ (URL) እዚህ ያስገቡ..." : "Or paste photo direct URL here..."}
                                value={newPhotoUrlInput}
                                onChange={(e) => setNewPhotoUrlInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleAddPhotoToEdit();
                                  }
                                }}
                                className="flex-1 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                              />
                              <button
                                type="button"
                                onClick={handleAddPhotoToEdit}
                                disabled={isUploadingToEdit}
                                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1 shadow-xs transition shrink-0 cursor-pointer"
                                title={isAm ? (newPhotoUrlInput.trim() ? "የፎቶውን ሊንክ ጨምር" : "ፎቶ ለመምረጥ ይጫኑ") : (newPhotoUrlInput.trim() ? "Add photo URL to set" : "Click to select and upload photos")}
                              >
                                <Plus size={14} /> Add
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                        <button
                          onClick={() => handleSaveCaption(item.id)}
                          disabled={isSavingCaption || isUploadingToEdit}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm disabled:opacity-60 cursor-pointer"
                        >
                          {isSavingCaption ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                          {isSavingCaption ? (isAm ? "በማስቀመጥ ላይ..." : "Saving...") : (isAm ? "ለውጦችን አስቀምጥ" : "Save Changes")}
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          disabled={isSavingCaption || isUploadingToEdit}
                          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-xs font-bold hover:bg-slate-200 dark:hover:bg-zinc-700 transition cursor-pointer"
                        >
                          <X size={14} /> {isAm ? "ሰርዝ" : "Cancel"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-slate-700 dark:text-zinc-300 italic font-medium flex-1">
                        {(() => {
                          const caption = getLocalizedField(item, "caption");
                          return caption ? `"${caption}"` : <span className="text-slate-400 dark:text-zinc-500 not-italic">{t("admin.noCaption")}</span>;
                        })()}
                      </p>
                      <button
                        onClick={() => {
                          setEditingId(item.id);
                          setEditCaptionEn(item.captionEn || item.caption || "");
                          setEditCaptionAm(item.captionAm || "");
                          setEditPosition(item.position || "top");
                          setEditFit(item.fit || "cover");
                          setEditCategory(item.category || "WEDDINGS");
                          setEditImages(item.images && item.images.length > 0 ? [...item.images] : [item.url]);
                          setNewPhotoUrlInput("");
                        }}
                        className="text-slate-400 dark:text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 transition shrink-0 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
                        title={t("admin.editMedia")}
                      >
                        <Edit2 size={14} />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-zinc-800 text-[11px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                    <span className="flex items-center gap-1">
                      {item.type === "VIDEO" ? <Film size={12} className="text-purple-500" /> : <ImageIcon size={12} className="text-blue-500" />}
                      {t(`admin.mediaType.${item.type.toLowerCase()}`)}
                    </span>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 flex items-center gap-1 transition"
                    >
                      <Trash2 size={14} /> {t("admin.deleteMedia")}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Add Media (Supports multiple files & multiple URLs) */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-8 shadow-2xl space-y-5 sm:space-y-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Title */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-4">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300 flex items-center gap-2">
                <Globe size={18} className="text-blue-600 dark:text-blue-400" />
                {t("admin.uploadNewMedia")}
              </h3>
              <button
                type="button"
                onClick={handleResetModalState}
                className="text-slate-400 hover:text-blue-900 dark:hover:text-white transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Source Segmented Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300">
                {t("admin.uploadSource", "Upload Source")}
              </label>
              <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setUploadSource("file")}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition ${
                    uploadSource === "file"
                      ? "bg-white dark:bg-zinc-900 text-blue-700 dark:text-blue-400 shadow-sm"
                      : "text-slate-600 dark:text-zinc-400 hover:text-blue-900 dark:hover:text-white"
                  }`}
                >
                  <HardDrive size={15} />
                  {t("admin.fromComputer", "Upload from Computer")}
                </button>
                <button
                  type="button"
                  onClick={() => setUploadSource("url")}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition ${
                    uploadSource === "url"
                      ? "bg-white dark:bg-zinc-900 text-blue-700 dark:text-blue-400 shadow-sm"
                      : "text-slate-600 dark:text-zinc-400 hover:text-blue-900 dark:hover:text-white"
                  }`}
                >
                  <Link size={15} />
                  {t("admin.fromUrl", "Direct URL")}
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateMedia} className="space-y-4">
              {/* Photo Framing / Grouping Layout Selector (Solves the scattered photos issue) */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-50/90 to-indigo-50/70 dark:from-blue-950/50 dark:to-zinc-850 border border-blue-200 dark:border-blue-900/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-950 dark:text-blue-300 flex items-center gap-1.5">
                    <Layers size={15} className="text-blue-600 dark:text-blue-400" />
                    {isAm ? "የፎቶዎች አቀማመጥ ዘዴ" : "Framing & Layout Mode"}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      uploadGroupingMode === "album"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300"
                    }`}
                  >
                    {uploadGroupingMode === "album"
                      ? (isAm ? "✨ 1 ፍሬም (የአንድ ሰው አልበም)" : "✨ 1 Frame (Album)")
                      : (isAm ? "የተለያዩ ፍሬሞች" : "Separate Frames")}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setUploadGroupingMode("album")}
                    className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 cursor-pointer ${
                      uploadGroupingMode === "album"
                        ? "bg-white dark:bg-zinc-800 border-blue-500 shadow-sm ring-1 ring-blue-500"
                        : "bg-white/60 dark:bg-zinc-900/60 border-slate-200 dark:border-zinc-700 hover:bg-white dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div
                      className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        uploadGroupingMode === "album"
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-400"
                      }`}
                    >
                      {uploadGroupingMode === "album" && <Check size={10} strokeWidth={3} />}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                        <span>{isAm ? "በአንድ ፍሬም ውስጥ (የአንድ ሰው አልበም)" : "Group in 1 Frame (Single Album)"}</span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold">
                          {isAm ? "(ይመረጣል)" : "(Recommended)"}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {isAm
                          ? "የአንድ ሰው የልደት ወይም የሰርግ ፎቶዎች እንዳይበተኑ በአንድ ፍሬም ውስጥ በስላይድ (carousel) ይቀመጣሉ"
                          : "Combines photos into 1 interactive card with slide controls so wedding/birthday shots don't scatter"}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadGroupingMode("separate")}
                    className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 cursor-pointer ${
                      uploadGroupingMode === "separate"
                        ? "bg-white dark:bg-zinc-800 border-blue-500 shadow-sm ring-1 ring-blue-500"
                        : "bg-white/60 dark:bg-zinc-900/60 border-slate-200 dark:border-zinc-700 hover:bg-white dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div
                      className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        uploadGroupingMode === "separate"
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-400"
                      }`}
                    >
                      {uploadGroupingMode === "separate" && <Check size={10} strokeWidth={3} />}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {isAm ? "በተለያዩ ፍሬሞች (Separate Frames)" : "Separate Individual Frames"}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {isAm
                          ? "እያንዳንዱ ፎቶ በራሱ ራሱን የቻለ ካርድ / ፍሬም ውስጥ ተለያይቶ ይቀመጣል"
                          : "Uploads each photo into its own separate standalone card/frame"}
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Option A: Multiple File Upload from Computer / Local Storage */}
              {uploadSource === "file" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300">
                      {t("admin.chooseFilePrompt", "Choose Photos or Videos")} *
                    </label>
                    {selectedFiles.length > 0 && (
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {t("admin.filesSelected", `${selectedFiles.length} files selected`).replace("{count}", String(selectedFiles.length))}
                        {photoCount > 0 && ` (${photoCount} ${t("admin.mediaType.photo")}${photoCount > 1 ? "s" : ""}`}
                        {videoCount > 0 && `${photoCount > 0 ? ", " : " ("}${videoCount} ${t("admin.mediaType.video")}${videoCount > 1 ? "s" : ""}`}
                        {(photoCount > 0 || videoCount > 0) && ")"}
                      </span>
                    )}
                  </div>

                  {/* Hidden multi-file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleAddFiles(e.target.files);
                      }
                      e.target.value = "";
                    }}
                  />

                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                      isDragging
                        ? "border-blue-500 bg-blue-50/80 dark:bg-blue-950/40"
                        : "border-slate-300 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-800/40 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:border-blue-400"
                    }`}
                  >
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
                      <Upload size={22} />
                    </div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {t("admin.dragDropPrompt", "Drag and drop your photos or videos here, or click to browse")}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("admin.supportedFormats", "Supports multiple JPG, PNG, WEBP, GIF, MP4, WEBM, MOV (Max 100MB each)")}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold shadow-sm hover:bg-blue-700 transition">
                        <FilePlus2 size={14} />
                        {selectedFiles.length === 0
                          ? t("admin.chooseFilePrompt", "Select Photos / Videos")
                          : t("admin.addMoreFiles", "Add More Files")}
                      </span>
                    </div>
                  </div>

                  {/* Selected Files Queue Grid */}
                  {selectedFiles.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Layers size={14} className="text-blue-600 dark:text-blue-400" />
                          {t("admin.selectedFile", "Selected Queue")} ({selectedFiles.length})
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold inline-flex items-center gap-1"
                          >
                            <Plus size={13} /> {t("admin.addMoreFiles", "Add More")}
                          </button>
                          <button
                            type="button"
                            onClick={handleClearAllFiles}
                            className="text-xs text-red-500 hover:underline font-semibold"
                          >
                            {t("admin.clearAll", "Clear All")}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto p-1 border border-slate-200 dark:border-zinc-800 rounded-xl bg-slate-50/50 dark:bg-zinc-800/30">
                        {selectedFiles.map((item, index) => (
                          <div
                            key={item.id}
                            className="relative group rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 overflow-hidden shadow-xs flex flex-col justify-between"
                          >
                            {/* Media thumbnail */}
                            <div className="relative aspect-[3/4] bg-black/90 overflow-hidden flex items-center justify-center">
                              {item.type === "VIDEO" ? (
                                <video
                                  src={item.previewUrl}
                                  className="h-full w-full object-cover object-top"
                                  muted
                                />
                              ) : (
                                <img
                                  src={item.previewUrl}
                                  alt={item.file.name}
                                  className="h-full w-full object-cover object-top"
                                />
                              )}

                              {/* Type tag */}
                              <span
                                className={`absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                  item.type === "VIDEO"
                                    ? "bg-purple-600 text-white"
                                    : "bg-blue-600 text-white"
                                }`}
                              >
                                {item.type}
                              </span>

                              {/* Index number */}
                              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-black/60 text-white text-[9px] font-bold">
                                #{index + 1}
                              </span>

                              {/* Remove single file button */}
                              <button
                                type="button"
                                onClick={() => handleRemoveFile(item.id)}
                                className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 text-white hover:bg-red-600 hover:text-white transition shadow-sm"
                                title={t("admin.removeFile", "Remove")}
                              >
                                <X size={13} />
                              </button>
                            </div>

                            {/* Details */}
                            <div className="p-2 space-y-1">
                              <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate" title={item.file.name}>
                                {item.file.name}
                              </p>
                              <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-zinc-400">
                                <span>{(item.file.size / (1024 * 1024)).toFixed(1)} MB</span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Top Focus</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Option B: Direct URL Input (Single or Multi-line) */}
              {uploadSource === "url" && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300">
                    Media Direct URL(s) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="https://res.cloudinary.com/...&#10;https://... (paste multiple URLs, one per line)"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none font-mono"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t("admin.multipleUrlsHelp", "Enter one or multiple URLs (one URL per line)")}
                  </p>
                </div>
              )}

              {/* Category & Type Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                    {t("admin.category")} ({t("admin.batchCategory", "Apply to all")})
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="WEDDINGS">{getCategoryLabel("WEDDINGS")}</option>
                    <option value="BIRTHDAYS">{getCategoryLabel("BIRTHDAYS")}</option>
                    <option value="STUDIO_PORTRAITS">{getCategoryLabel("STUDIO_PORTRAITS")}</option>
                    <option value="GRADUATION">{getCategoryLabel("GRADUATION")}</option>
                    <option value="ENGAGEMENT_PREWEDDING">{getCategoryLabel("ENGAGEMENT_PREWEDDING")}</option>
                    <option value="MATERNITY_BABY">{getCategoryLabel("MATERNITY_BABY")}</option>
                    <option value="FAMILY">{getCategoryLabel("FAMILY")}</option>
                    <option value="COMMERCIAL_EVENTS">{getCategoryLabel("COMMERCIAL_EVENTS")}</option>
                    <option value="TRADITIONAL_CULTURAL">{getCategoryLabel("TRADITIONAL_CULTURAL")}</option>
                    <option value="FASHION_MODEL">{getCategoryLabel("FASHION_MODEL")}</option>
                    <option value="VIDEOS">{getCategoryLabel("VIDEOS")}</option>
                  </select>
                </div>

                {uploadSource === "url" && (
                  <div>
                    <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                      {t("admin.mediaTypeLabel")}
                    </label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as "PHOTO" | "VIDEO")}
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                    >
                      <option value="PHOTO">{t("admin.mediaType.photo")}</option>
                      <option value="VIDEO">{t("admin.mediaType.video")}</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Dual Language Captions */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                    {t("admin.captionEn")}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Wedding golden hour pose"
                    value={newCaptionEn}
                    onChange={(e) => setNewCaptionEn(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {t("admin.batchCaptionHelp", "Applied to any files without custom captions")}
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-amber-700 dark:text-amber-400 mb-1">
                    {t("admin.captionAm")}
                  </label>
                  <input
                    type="text"
                    placeholder="ምሳሌ፡ የሰርግ ፎቶ በጥሩ ቦታ"
                    value={newCaptionAm}
                    onChange={(e) => setNewCaptionAm(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none font-serif"
                  />
                </div>
              </div>

              {/* Featured toggle */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="featured"
                  checked={newFeatured}
                  onChange={(e) => setNewFeatured(e.target.checked)}
                  className="rounded border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-blue-600 focus:ring-blue-600"
                />
                <label htmlFor="featured" className="text-xs text-slate-700 dark:text-zinc-300 font-medium cursor-pointer">
                  {t("admin.markFeatured")}
                </label>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-zinc-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {uploadProgressText && (
                    <span className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold animate-pulse">
                      <Loader2 size={14} className="animate-spin" />
                      {uploadProgressText}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetModalState}
                    disabled={submitting}
                    className="rounded-full border border-slate-300 dark:border-zinc-700 px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800"
                  >
                    {t("booking.previousStep")}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-blue-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-600/20 inline-flex items-center gap-2 disabled:opacity-70"
                  >
                    {submitting && <Loader2 size={14} className="animate-spin" />}
                    {submitting
                      ? t("admin.uploading", "Uploading...")
                      : uploadSource === "file" && selectedFiles.length > 1
                      ? t("admin.uploadCount", `Upload ${selectedFiles.length} Items`).replace("{count}", String(selectedFiles.length))
                      : t("admin.savePackage", "Save Media")}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Media Preview Modal */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden space-y-4"
          >
            <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-bold px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800">
                  {getCategoryLabel(previewItem.category)}
                </span>
                <span className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400">
                  {t(`admin.mediaType.${previewItem.type.toLowerCase()}`)}
                </span>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="text-slate-400 hover:text-blue-900 dark:hover:text-white transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="px-6">
              {(() => {
                const previewPhotos = previewItem.images && previewItem.images.length > 0 ? previewItem.images : [previewItem.url];
                const activePhotoUrl = previewPhotos[previewSubIdx] || previewItem.url;
                return (
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black flex items-center justify-center">
                    {previewItem.type === "VIDEO" ? (
                      <video src={previewItem.url} controls autoPlay className="max-h-full max-w-full object-contain" />
                    ) : (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={activePhotoUrl} alt="Full view" className="max-h-full max-w-full object-contain" />
                        {previewPhotos.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() => setPreviewSubIdx((prev) => (prev - 1 + previewPhotos.length) % previewPhotos.length)}
                              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/90 shadow-lg"
                            >
                              <ChevronLeft size={20} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewSubIdx((prev) => (prev + 1) % previewPhotos.length)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/90 shadow-lg"
                            >
                              <ChevronRight size={20} />
                            </button>
                            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 text-white text-xs font-bold px-3 py-1 rounded-full border border-white/20">
                              {previewSubIdx + 1} / {previewPhotos.length}
                            </span>
                          </>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="px-6 pb-6 pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {getLocalizedField(previewItem, "caption") || t("admin.noCaption")}
                </p>
                <p className="text-[11px] text-slate-400 font-mono truncate max-w-md mt-0.5">
                  {previewItem.url}
                </p>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="px-5 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-zinc-700 transition"
              >
                {t("admin.closePreview", "Close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
