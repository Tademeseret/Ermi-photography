"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Check, X, Globe } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

interface Package {
  id: string;
  title: string;
  titleEn?: string;
  titleAm?: string;
  description: string;
  descriptionEn?: string;
  descriptionAm?: string;
  price: number;
  durationMin: number;
  category: string;
  features: string[];
  active: boolean;
}

export default function AdminPackageManager() {
  const { t, getCategoryLabel, getLocalizedField } = useLanguage();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingPkg, setEditingPkg] = useState<Package | null>(null);

  // Form State
  const [titleEn, setTitleEn] = useState("");
  const [titleAm, setTitleAm] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionAm, setDescriptionAm] = useState("");
  const [price, setPrice] = useState<number>(3500);
  const [durationMin, setDurationMin] = useState<number>(60);
  const [category, setCategory] = useState("STUDIO_PORTRAITS");
  const [featuresText, setFeaturesText] = useState("");
  const [active, setActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchPackages = () => {
    setLoading(true);
    fetch("/api/packages")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setPackages(data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleOpenModal = (pkg?: Package) => {
    if (pkg) {
      setEditingPkg(pkg);
      setTitleEn(pkg.titleEn || pkg.title || "");
      setTitleAm(pkg.titleAm || "");
      setDescriptionEn(pkg.descriptionEn || pkg.description || "");
      setDescriptionAm(pkg.descriptionAm || "");
      setPrice(pkg.price);
      setDurationMin(pkg.durationMin);
      setCategory(pkg.category);
      setFeaturesText(pkg.features.join("\n"));
      setActive(pkg.active);
    } else {
      setEditingPkg(null);
      setTitleEn("");
      setTitleAm("");
      setDescriptionEn("");
      setDescriptionAm("");
      setPrice(5000);
      setDurationMin(60);
      setCategory("STUDIO_PORTRAITS");
      setFeaturesText("10 High-res photos\n1 outfit change\nPrivate gallery");
      setActive(true);
    }
    setShowModal(true);
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const features = featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    const payload = {
      title: titleEn || titleAm,
      titleEn,
      titleAm,
      description: descriptionEn || descriptionAm,
      descriptionEn,
      descriptionAm,
      price: Number(price),
      durationMin: Number(durationMin),
      category,
      features,
      active,
    };

    try {
      const url = editingPkg ? `/api/packages/${editingPkg.id}` : "/api/packages";
      const method = editingPkg ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        fetchPackages();
      } else {
        alert("Failed to save package.");
      }
    } catch {
      alert("Error saving package.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this package?")) return;
    try {
      const res = await fetch(`/api/packages/${id}`, { method: "DELETE" });
      if (res.ok) fetchPackages();
    } catch {
      alert("Error deleting package.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-900 dark:text-blue-300 font-[family-name:var(--font-display)]">
            {t("admin.packagesManager")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("admin.packagesSubtitle")}
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white hover:bg-blue-700 transition shadow-md shadow-blue-600/20"
        >
          <Plus size={18} />
          {t("admin.addNewPackage")}
        </button>
      </div>

      {/* Packages Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400">{t("admin.uploading")}</div>
      ) : packages.length === 0 ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800">
          {t("portfolio.noMediaFound")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-2xl border p-6 flex flex-col justify-between transition-all shadow-sm ${
                pkg.active
                  ? "border-blue-600 dark:border-blue-500 bg-white dark:bg-zinc-900 ring-1 ring-blue-600/10"
                  : "border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-850 opacity-75"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-800/40">
                    {getCategoryLabel(pkg.category)}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded shadow-sm ${
                      pkg.active
                        ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                        : "bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                    }`}
                  >
                    {pkg.active ? t("admin.active") : t("admin.hidden")}
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="text-xl font-bold text-blue-900 dark:text-blue-300">{getLocalizedField(pkg, "title")}</h3>
                </div>

                <div className="mt-2">
                  <p className="text-xs text-slate-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                    {getLocalizedField(pkg, "description")}
                  </p>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 dark:border-zinc-800 pt-4">
                  <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {pkg.price.toLocaleString()} ETB
                  </span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                    {pkg.durationMin} {t("booking.minutes")}
                  </span>
                </div>

                <div className="mt-4 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                    {t("admin.featuresList")}:
                  </span>
                  <ul className="space-y-1 mt-1">
                    {pkg.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-zinc-300 font-medium">
                        <Check size={12} className="text-blue-500 dark:text-blue-400 shrink-0" />
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                <button
                  onClick={() => handleOpenModal(pkg)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition"
                >
                  <Edit2 size={14} /> {t("admin.editPackage")}
                </button>
                <button
                  onClick={() => handleDelete(pkg.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 dark:hover:text-red-400 transition"
                >
                  <Trash2 size={14} /> {t("admin.deletePackage")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-8 shadow-2xl space-y-5 sm:space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-4">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300 flex items-center gap-2">
                <Globe size={18} className="text-blue-600 dark:text-blue-400" />
                {editingPkg ? t("admin.editPackage") : t("admin.addNewPackage")}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-blue-900 dark:hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="space-y-4">
              {/* English & Amharic Titles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                    {t("admin.titleEn")} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VIP Studio Portrait"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-amber-700 dark:text-amber-400 mb-1">
                    {t("admin.titleAm")} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ምሳሌ፡ ቪአይፒ ግላዊ ስቱዲዮ"
                    value={titleAm}
                    onChange={(e) => setTitleAm(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none font-serif"
                  />
                </div>
              </div>

              {/* English & Amharic Descriptions */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                    {t("admin.descEn")}
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief overview of what this tier includes..."
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-amber-700 dark:text-amber-400 mb-1">
                    {t("admin.descAm")}
                  </label>
                  <textarea
                    rows={2}
                    placeholder="አጭር የፓኬጁ መግለጫ በአማርኛ..."
                    value={descriptionAm}
                    onChange={(e) => setDescriptionAm(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none font-serif"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                    {t("admin.priceEtb")} *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                    {t("admin.durationMinutes")} *
                  </label>
                  <input
                    type="number"
                    required
                    min={15}
                    value={durationMin}
                    onChange={(e) => setDurationMin(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">{t("admin.category")}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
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

              <div>
                <label className="block text-xs font-bold uppercase text-blue-900 dark:text-blue-300 mb-1">
                  {t("admin.featuresList")}
                </label>
                <textarea
                  rows={3}
                  placeholder={"20 edited photos\n1 outfit change\nPrivate gallery"}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3.5 py-2 text-xs text-slate-800 dark:text-zinc-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="active"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="rounded border-slate-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-600 bg-white dark:bg-zinc-800"
                />
                <label htmlFor="active" className="text-xs text-slate-700 dark:text-zinc-300 font-medium">
                  {t("admin.activePackage")}
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-full border border-slate-300 dark:border-zinc-700 px-6 py-2 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition"
                >
                  {t("booking.previousStep")}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-blue-600 px-6 py-2 text-xs font-bold text-white hover:bg-blue-700 transition shadow-md shadow-blue-600/20 disabled:opacity-50"
                >
                  {submitting ? t("admin.saving") : t("admin.savePackage")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
