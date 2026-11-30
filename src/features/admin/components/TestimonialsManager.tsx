import { useEffect, useState, type ChangeEvent } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import {
  uploadHomepageAsset,
  useHomepageMutations,
} from '@/features/admin/api/useAdminHomepage';
import type { HomepageTestimonial } from '@/shared/types/domain';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { isSafeUrl } from '@/shared/validation/url';
import { cn } from '@/shared/components/ui/cn';

type Draft = {
  customer_name: string;
  handle: string;
  media_url: string;
  media_type: 'image' | 'video';
  poster_url: string;
  quote_ar: string;
  quote_en: string;
  rating: number;
};

const BLANK: Draft = {
  customer_name: '',
  handle: '',
  media_url: '',
  media_type: 'image',
  poster_url: '',
  quote_ar: '',
  quote_en: '',
  rating: 5,
};

interface TestimonialsManagerProps {
  testimonials: HomepageTestimonial[];
}

export function TestimonialsManager({ testimonials }: TestimonialsManagerProps) {
  const mutations = useHomepageMutations();
  const [draft, setDraft] = useState<Draft>(BLANK);
  const [uploadingNew, setUploadingNew] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, Partial<HomepageTestimonial>>>({});

  useEffect(() => {
    const map: Record<string, Partial<HomepageTestimonial>> = {};
    for (const item of testimonials) map[item.id] = { ...item };
    setEdits(map);
  }, [testimonials]);

  const uploadFor = async (
    e: ChangeEvent<HTMLInputElement>,
    apply: (url: string) => void,
    setBusy: (v: boolean) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadHomepageAsset(file, 'testimonials');
      apply(url);
      toast.success('تم رفع الصورة');
    } catch (err) {
      toast.error((err as Error).message || 'فشل رفع الصورة');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleAdd = async () => {
    if (!draft.customer_name.trim() || !draft.media_url.trim()) {
      toast.error('يرجى إدخال اسم العميل ورابط الصورة أو الفيديو');
      return;
    }
    if (!isSafeUrl(draft.media_url)) {
      toast.error('رابط الوسائط غير صالح');
      return;
    }
    if (draft.poster_url.trim() && !isSafeUrl(draft.poster_url)) {
      toast.error('رابط صورة الغلاف غير صالح');
      return;
    }
    try {
      await mutations.upsertTestimonial.mutateAsync({
        customer_name: draft.customer_name.trim(),
        handle: draft.handle.trim(),
        media_url: draft.media_url.trim(),
        media_type: draft.media_type,
        poster_url: draft.poster_url.trim(),
        quote_ar: draft.quote_ar.trim(),
        quote_en: draft.quote_en.trim(),
        rating: draft.rating,
        display_order: testimonials.length + 1,
        is_active: true,
      });
      setDraft(BLANK);
      toast.success('تمت إضافة رأي العميل');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleSave = async (item: HomepageTestimonial) => {
    const patch = edits[item.id];
    if (!patch) return;
    if (patch.media_url && !isSafeUrl(patch.media_url)) {
      toast.error('رابط الوسائط غير صالح');
      return;
    }
    try {
      await mutations.upsertTestimonial.mutateAsync({
        ...item,
        ...patch,
        id: item.id,
      });
      toast.success('تم حفظ التعديل');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await mutations.deleteTestimonial.mutateAsync(id);
      toast.success('تم حذف الرأي');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleSwapOrder = async (idx: number, dir: -1 | 1) => {
    const a = testimonials[idx];
    const b = testimonials[idx + dir];
    if (!a || !b) return;
    try {
      await Promise.all([
        mutations.upsertTestimonial.mutateAsync({ ...a, display_order: b.display_order }),
        mutations.upsertTestimonial.mutateAsync({ ...b, display_order: a.display_order }),
      ]);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const fieldClass =
    'w-full rounded-[12px] border border-[#1C1C1C]/20 bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1C1C] outline-none focus:border-[#1C1C1C]';

  return (
    <div className="space-y-6">
      {/* Add new */}
      <div className="rounded-[12px] border border-[#1C1C1C]/12 bg-[#FFFFFF] p-5 shadow-2xs">
        <h3 className="mb-4 text-sm font-extrabold text-[#1C1C1C]">إضافة رأي عميل جديد</h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            placeholder="اسم العميل *"
            value={draft.customer_name}
            onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })}
          />
          <Input
            placeholder="الحساب (اختياري) — مثال: @ahmed"
            value={draft.handle}
            onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
          />

          <select
            value={draft.media_type}
            onChange={(e) =>
              setDraft({ ...draft, media_type: e.target.value as 'image' | 'video' })
            }
            className={fieldClass}
          >
            <option value="image">صورة (سكرين شوت)</option>
            <option value="video">فيديو</option>
          </select>

          <select
            value={draft.rating}
            onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}
            className={fieldClass}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} نجوم
              </option>
            ))}
          </select>

          <div className="sm:col-span-2">
            <Input
              placeholder="رابط الصورة أو الفيديو *"
              value={draft.media_url}
              onChange={(e) => setDraft({ ...draft, media_url: e.target.value })}
            />
            {draft.media_type === 'image' && (
              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-[#1C1C1C]/20 px-3 py-2 text-xs font-bold text-[#1C1C1C] hover:border-[#1C1C1C] hover:text-[#1C1C1C]">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingNew ? 'جاري الرفع…' : 'رفع صورة من جهازك'}</span>
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png"
                  className="hidden"
                  disabled={uploadingNew}
                  onChange={(e) =>
                    uploadFor(e, (url) => setDraft((p) => ({ ...p, media_url: url })), setUploadingNew)
                  }
                />
              </label>
            )}
          </div>

          {draft.media_type === 'video' && (
            <div className="sm:col-span-2">
              <Input
                placeholder="صورة غلاف الفيديو (poster) — اختياري"
                value={draft.poster_url}
                onChange={(e) => setDraft({ ...draft, poster_url: e.target.value })}
              />
            </div>
          )}

          <textarea
            placeholder="نص الرأي بالعربي"
            rows={3}
            value={draft.quote_ar}
            onChange={(e) => setDraft({ ...draft, quote_ar: e.target.value })}
            className={fieldClass}
          />
          <textarea
            placeholder="Review text in English (optional)"
            rows={3}
            value={draft.quote_en}
            onChange={(e) => setDraft({ ...draft, quote_en: e.target.value })}
            className={fieldClass}
          />
        </div>

        <Button
          className="mt-4"
          onClick={handleAdd}
          loading={mutations.upsertTestimonial.isPending}
        >
          <Plus className="h-4 w-4" />
          <span>إضافة الرأي</span>
        </Button>
      </div>

      {/* Existing */}
      {testimonials.length === 0 ? (
        <p className="rounded-[12px] border border-dashed border-[#1C1C1C]/20 p-8 text-center text-sm text-[#1C1C1C]/60">
          لا توجد آراء بعد — أضف أول رأي من الأعلى وسيظهر في الصفحة الرئيسية فوراً.
        </p>
      ) : (
        <div className="space-y-3">
          {testimonials.map((item, idx) => {
            const patch = edits[item.id] ?? {};
            const merged = { ...item, ...patch };

            return (
              <div
                key={item.id}
                className={cn(
                  'grid gap-4 rounded-[12px] border border-[#1C1C1C]/12 bg-[#FFFFFF] p-4 shadow-2xs sm:grid-cols-[120px_1fr]',
                  !merged.is_active && 'opacity-60',
                )}
              >
                <div className="relative aspect-4/5 overflow-hidden rounded-[12px] bg-[#F5F5F5]">
                  {merged.media_type === 'video' ? (
                    <video
                      src={merged.media_url}
                      poster={merged.poster_url || undefined}
                      className="h-full w-full object-cover"
                      muted
                    />
                  ) : (
                    <img
                      src={merged.media_url}
                      alt={merged.customer_name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      value={merged.customer_name}
                      placeholder="اسم العميل"
                      onChange={(e) =>
                        setEdits((p) => ({
                          ...p,
                          [item.id]: { ...p[item.id], customer_name: e.target.value },
                        }))
                      }
                    />
                    <Input
                      value={merged.handle}
                      placeholder="الحساب"
                      onChange={(e) =>
                        setEdits((p) => ({
                          ...p,
                          [item.id]: { ...p[item.id], handle: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <Input
                    value={merged.media_url}
                    placeholder="رابط الوسائط"
                    onChange={(e) =>
                      setEdits((p) => ({
                        ...p,
                        [item.id]: { ...p[item.id], media_url: e.target.value },
                      }))
                    }
                  />

                  <textarea
                    rows={2}
                    value={merged.quote_ar}
                    placeholder="نص الرأي بالعربي"
                    onChange={(e) =>
                      setEdits((p) => ({
                        ...p,
                        [item.id]: { ...p[item.id], quote_ar: e.target.value },
                      }))
                    }
                    className={fieldClass}
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" onClick={() => handleSave(item)}>
                      <Save className="h-3.5 w-3.5" />
                      <span>حفظ</span>
                    </Button>

                    <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-none border border-[#1C1C1C]/20 px-3 text-xs font-bold text-[#1C1C1C] hover:border-[#1C1C1C] hover:text-[#1C1C1C]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingId === item.id ? 'جاري الرفع…' : 'تغيير الصورة'}</span>
                      <input
                        type="file"
                        accept="image/webp,image/jpeg,image/png"
                        className="hidden"
                        disabled={uploadingId === item.id}
                        onChange={(e) =>
                          uploadFor(
                            e,
                            (url) =>
                              setEdits((p) => ({
                                ...p,
                                [item.id]: { ...p[item.id], media_url: url, media_type: 'image' },
                              })),
                            (v) => setUploadingId(v ? item.id : null),
                          )
                        }
                      />
                    </label>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        mutations.upsertTestimonial.mutate({
                          ...item,
                          is_active: !item.is_active,
                        })
                      }
                    >
                      {item.is_active ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      <span>{item.is_active ? 'إخفاء' : 'إظهار'}</span>
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      disabled={idx === 0}
                      onClick={() => handleSwapOrder(idx, -1)}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={idx === testimonials.length - 1}
                      onClick={() => handleSwapOrder(idx, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>

                    <Button size="sm" variant="danger" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
