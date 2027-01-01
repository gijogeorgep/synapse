import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  Mail,
  Send,
  Eye,
  Upload,
  Sparkles,
  Users,
  Search,
  CheckSquare,
  Square,
  AlertTriangle,
  Loader2,
  X,
  FlaskConical,
} from "lucide-react";
import {
  getEmailCampaignRecipients,
  previewEmailCampaign,
  sendTestEmailCampaign,
  sendBulkEmailCampaign,
  uploadImage,
} from "../../../api/services";

const OCCASION_PRESETS = [
  {
    id: "new_year",
    label: "New Year",
    accentColor: "#1a7fd4",
    subject: "Happy New Year 2027 from Synapse Edu Hub!",
    heading: "Happy New Year 2027! ✨",
    message:
      "As we step into 2027, the entire team at Synapse Edu Hub wishes you a year filled with growth, clarity, and remarkable achievements.\n\nThank you for being a valued part of India's Most Focused Learning Ecosystem. We look forward to supporting your learning journey and celebrating many more milestones together this year!",
    wishQuote:
      "May every day bring you closer to your goals and fill your life with joy, peace, and prosperity.",
    ctaText: "Visit Synapse Edu Hub",
    ctaUrl: "https://synapseeduhub.com",
  },
  {
    id: "onam",
    label: "Onam",
    accentColor: "#d97706",
    subject: "Happy Onam from Synapse Edu Hub!",
    heading: "Happy Onam! 🌼",
    message:
      "Wishing you and your family a joyous, prosperous, and colorful Onam filled with happiness and togetherness.\n\nMay this festive season bring renewed energy and success to your learning journey.",
    wishQuote:
      "May the spirit of Onam fill your home with peace, abundance, and endless smiles.",
    ctaText: "Explore Synapse Edu Hub",
    ctaUrl: "https://synapseeduhub.com",
  },
  {
    id: "eid",
    label: "Eid",
    accentColor: "#059669",
    subject: "Eid Mubarak from Synapse Edu Hub!",
    heading: "Eid Mubarak! 🌙",
    message:
      "On this blessed occasion, the entire Synapse Edu Hub family extends warm wishes to you and your loved ones.\n\nMay your hard work be rewarded with knowledge, peace, and lasting success.",
    wishQuote:
      "Wishing you joy, harmony, and prosperity today and throughout the year ahead.",
    ctaText: "Visit Synapse Edu Hub",
    ctaUrl: "https://synapseeduhub.com",
  },
  {
    id: "diwali",
    label: "Diwali",
    accentColor: "#ea580c",
    subject: "Happy Diwali from Synapse Edu Hub!",
    heading: "Happy Diwali! 🪔",
    message:
      "May the festival of lights illuminate your path with wisdom, confidence, and bright opportunities.\n\nWishing you and your family a safe, joyful, and prosperous Diwali!",
    wishQuote:
      "Let the light of knowledge guide you toward every goal you set this year.",
    ctaText: "Visit Synapse Edu Hub",
    ctaUrl: "https://synapseeduhub.com",
  },
  {
    id: "christmas",
    label: "Christmas",
    accentColor: "#dc2626",
    subject: "Merry Christmas from Synapse Edu Hub!",
    heading: "Merry Christmas! 🎄",
    message:
      "Wishing you a season filled with warmth, gratitude, and joyful moments with your family and friends.\n\nThank you for learning and growing with Synapse Edu Hub.",
    wishQuote:
      "May peace, hope, and happiness stay with you throughout this festive season.",
    ctaText: "Visit Synapse Edu Hub",
    ctaUrl: "https://synapseeduhub.com",
  },
  {
    id: "exam_wishes",
    label: "Exam Wishes",
    accentColor: "#4f46e5",
    subject: "All the Best for Your Exams — Synapse Edu Hub",
    heading: "You've Got This! 🎯",
    message:
      "As your upcoming exams approach, remember that consistent effort and calm focus make all the difference.\n\nRevise well, stay confident, and trust the preparation you have put in. We are cheering for you!",
    wishQuote:
      "Success is the sum of small efforts, repeated day in and day out. Best of luck!",
    ctaText: "Open Student Portal",
    ctaUrl: "https://synapseeduhub.com",
  },
  {
    id: "custom",
    label: "Custom",
    accentColor: "#1a7fd4",
    subject: "Warm Greetings from Synapse Edu Hub",
    heading: "Greetings from Synapse Edu Hub",
    message:
      "We are excited to share a special message with our Synapse Edu Hub community.\n\nThank you for being part of our learning ecosystem!",
    wishQuote: "",
    ctaText: "Visit Synapse Edu Hub",
    ctaUrl: "https://synapseeduhub.com",
  },
];

const ROLE_TABS = [
  { id: "all", label: "All" },
  { id: "institutional", label: "Institutional Students" },
  { id: "independent", label: "Independent Students" },
  { id: "teacher", label: "Teachers" },
  { id: "admin", label: "Admins" },
];

const EmailCampaigns = () => {
  const [selectedPreset, setSelectedPreset] = useState("new_year");
  const [form, setForm] = useState({
    subject: OCCASION_PRESETS[0].subject,
    heading: OCCASION_PRESETS[0].heading,
    message: OCCASION_PRESETS[0].message,
    wishQuote: OCCASION_PRESETS[0].wishQuote,
    imageUrl: "",
    ctaText: OCCASION_PRESETS[0].ctaText,
    ctaUrl: OCCASION_PRESETS[0].ctaUrl,
    accentColor: OCCASION_PRESETS[0].accentColor,
    replyTo: "",
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [recipients, setRecipients] = useState([]);
  const [loadingRecipients, setLoadingRecipients] = useState(true);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [roleFilter, setRoleFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [previewHtml, setPreviewHtml] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [testEmailsInput, setTestEmailsInput] = useState("");
  const [sendingTest, setSendingTest] = useState(false);

  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [sendingBulk, setSendingBulk] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    fetchRecipients();
  }, []);

  const fetchRecipients = async () => {
    try {
      setLoadingRecipients(true);
      const data = await getEmailCampaignRecipients();
      const list = Array.isArray(data?.recipients) ? data.recipients : [];
      setRecipients(list);
      // Pre-select all real users, excluding flagged test/invalid accounts by default
      const initialSelected = new Set(
        list.filter((u) => !u.isSuggestedExclude).map((u) => u._id)
      );
      setSelectedIds(initialSelected);
    } catch (error) {
      toast.error(error?.message || "Failed to load recipients");
    } finally {
      setLoadingRecipients(false);
    }
  };

  const applyPreset = (preset) => {
    setSelectedPreset(preset.id);
    setForm((prev) => ({
      ...prev,
      subject: preset.subject,
      heading: preset.heading,
      message: preset.message,
      wishQuote: preset.wishQuote,
      ctaText: preset.ctaText,
      ctaUrl: preset.ctaUrl,
      accentColor: preset.accentColor,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("image", file);

    try {
      setUploadingImage(true);
      const res = await uploadImage(fd);
      if (res?.url) {
        setForm((prev) => ({ ...prev, imageUrl: res.url }));
        toast.success("Poster image uploaded");
      } else {
        toast.error("Upload succeeded but no URL returned");
      }
    } catch (error) {
      toast.error(error?.message || "Image upload failed");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const filteredRecipients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recipients.filter((u) => {
      if (roleFilter === "institutional" && !(u.role === "student" && u.userType === "institutional")) {
        return false;
      }
      if (roleFilter === "independent" && !(u.role === "student" && u.userType === "independent")) {
        return false;
      }
      if (roleFilter === "teacher" && u.role !== "teacher") {
        return false;
      }
      if (roleFilter === "admin" && u.role !== "admin" && u.role !== "superadmin") {
        return false;
      }
      if (q) {
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [recipients, roleFilter, searchQuery]);

  const toggleRecipient = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredRecipients.forEach((u) => next.add(u._id));
      return next;
    });
  };

  const deselectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredRecipients.forEach((u) => next.delete(u._id));
      return next;
    });
  };

  const excludeSuggestedTestAccounts = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      recipients.forEach((u) => {
        if (u.isSuggestedExclude) next.delete(u._id);
      });
      return next;
    });
    toast.success("Excluded flagged test/invalid accounts");
  };

  const handleOpenPreview = async () => {
    try {
      setLoadingPreview(true);
      const res = await previewEmailCampaign({
        ...form,
        userName: "Student / User Name",
      });
      setPreviewHtml(res?.html || "");
      setPreviewOpen(true);
    } catch (error) {
      toast.error(error?.message || "Failed to generate preview");
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleSendTest = async () => {
    if (!form.subject.trim()) {
      return toast.error("Please enter an email subject first");
    }
    if (!testEmailsInput.trim()) {
      return toast.error("Enter at least one test email address");
    }
    try {
      setSendingTest(true);
      const res = await sendTestEmailCampaign({
        ...form,
        testEmails: testEmailsInput,
      });
      if (res?.sent > 0) {
        toast.success(`Test email sent to ${res.sent} address(es)`);
      }
      if (res?.failed > 0) {
        toast.error(`${res.failed} test email(s) failed`);
      }
    } catch (error) {
      toast.error(error?.message || "Failed to send test email");
    } finally {
      setSendingTest(false);
    }
  };

  const handleConfirmBulkSend = async () => {
    if (!form.subject.trim()) {
      return toast.error("Email subject is required");
    }
    if (selectedIds.size === 0) {
      return toast.error("Select at least one recipient");
    }
    try {
      setSendingBulk(true);
      const res = await sendBulkEmailCampaign({
        ...form,
        recipientIds: Array.from(selectedIds),
      });
      setLastResult(res);
      setConfirmSendOpen(false);
      toast.success(`Sent: ${res.sent}, Failed: ${res.failed}`);
    } catch (error) {
      toast.error(error?.message || "Bulk send failed");
    } finally {
      setSendingBulk(false);
    }
  };

  const flaggedCount = useMemo(
    () => recipients.filter((u) => u.isSuggestedExclude).length,
    [recipients]
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Email Campaigns & Wishes</h1>
            <p className="text-sm text-slate-500">
              Choose an occasion template, upload a poster, preview, test, and send from{" "}
              <span className="font-medium text-slate-700">Synapse Edu Hub</span>.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenPreview}
            disabled={loadingPreview}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            {loadingPreview ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
            Live Preview
          </button>
          <button
            type="button"
            onClick={() => {
              if (!form.subject.trim()) return toast.error("Email subject is required");
              if (selectedIds.size === 0) return toast.error("Select at least one recipient");
              setConfirmSendOpen(true);
            }}
            disabled={sendingBulk || selectedIds.size === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 shadow-sm"
          >
            <Send className="h-4 w-4" />
            Send to {selectedIds.size} Users
          </button>
        </div>
      </div>

      {lastResult && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="text-sm text-emerald-900">
            <strong>Last Campaign Complete:</strong> {lastResult.sent} sent, {lastResult.failed} failed
            (out of {lastResult.total}).
          </div>
          <button
            type="button"
            onClick={() => setLastResult(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Occasion Presets */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Sparkles className="h-4 w-4 text-blue-600" />
          Select Occasion Template
        </div>
        <div className="flex flex-wrap gap-2">
          {OCCASION_PRESETS.map((preset) => {
            const active = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-all ${
                  active
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Editor + Recipients */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Template Editor */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Email Content & Poster</h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email Subject *
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Happy New Year 2027 from Synapse Edu Hub!"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Accent Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.accentColor}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className="h-9 w-12 rounded-lg border border-slate-200 cursor-pointer"
                />
                <span className="text-xs text-slate-500 font-mono">{form.accentColor}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Poster / Banner Image (Optional)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="Paste image URL or upload from computer..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 cursor-pointer shrink-0">
                {uploadingImage ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploadingImage ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploadingImage}
                />
              </label>
            </div>
            {form.imageUrl && (
              <div className="mt-2 relative inline-block">
                <img
                  src={form.imageUrl}
                  alt="Campaign Poster"
                  className="h-28 w-auto rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, imageUrl: "" })}
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs hover:bg-red-600"
                  title="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Heading
            </label>
            <input
              type="text"
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-600">
                Message Body
              </label>
              <span className="text-[11px] text-slate-400">
                Greeting automatically uses each user&apos;s name: &quot;Dear &lt;Name&gt;,&quot;
              </span>
            </div>
            <textarea
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Highlighted Wish / Quote Box (Optional)
            </label>
            <textarea
              rows={2}
              value={form.wishQuote}
              onChange={(e) => setForm({ ...form, wishQuote: e.target.value })}
              placeholder="Leave blank to hide the quote card"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Button Text (Optional)
              </label>
              <input
                type="text"
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Button Link
              </label>
              <input
                type="text"
                value={form.ctaUrl}
                onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Reply-To Email (Optional)
              </label>
              <input
                type="email"
                value={form.replyTo}
                onChange={(e) => setForm({ ...form, replyTo: e.target.value })}
                placeholder="noreply@synapseeduhub.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Test Email Box */}
          <div className="pt-3 border-t border-slate-100">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <FlaskConical className="h-3.5 w-3.5 text-amber-600" />
              Send Test Email Before Official Broadcast
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={testEmailsInput}
                onChange={(e) => setTestEmailsInput(e.target.value)}
                placeholder="e.g. 21ucap1301@shcollege.ac.in, amithgirish03@gmail.com"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleSendTest}
                disabled={sendingTest}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-white text-sm font-medium hover:bg-slate-900 disabled:opacity-50 shrink-0"
              >
                {sendingTest ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Send Test
              </button>
            </div>
          </div>
        </div>

        {/* Right: Audience & Recipient List */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                Recipients ({selectedIds.size} / {recipients.length})
              </h2>
            </div>
            {flaggedCount > 0 && (
              <button
                type="button"
                onClick={excludeSuggestedTestAccounts}
                className="text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg"
              >
                Exclude {flaggedCount} Test/Invalid
              </button>
            )}
          </div>

          {/* Role Filter Pills */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  roleFilter === tab.id
                    ? "bg-blue-50 text-blue-700 border-blue-200"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Bulk Select */}
          <div className="flex items-center gap-2 mb-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or email..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={selectAllFiltered}
              className="text-xs font-medium text-blue-600 hover:underline px-1.5"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={deselectAllFiltered}
              className="text-xs font-medium text-slate-500 hover:underline px-1.5"
            >
              Clear
            </button>
          </div>

          {/* Scrollable User List */}
          <div className="flex-1 max-h-[480px] overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
            {loadingRecipients ? (
              <div className="p-8 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading recipients...
              </div>
            ) : filteredRecipients.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No users match this filter.</div>
            ) : (
              filteredRecipients.map((u) => {
                const checked = selectedIds.has(u._id);
                return (
                  <label
                    key={u._id}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 cursor-pointer"
                  >
                    <button
                      type="button"
                      onClick={() => toggleRecipient(u._id)}
                      className="text-blue-600 shrink-0"
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-300" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1" onClick={() => toggleRecipient(u._id)}>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-slate-800 truncate">
                          {u.name}
                        </span>
                        {u.isSuggestedExclude && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            <AlertTriangle className="h-2.5 w-2.5" /> Test/Invalid
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{u.email}</div>
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize shrink-0">
                      {u.role === "student" ? u.userType : u.role}
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Email Live Preview</h3>
                <p className="text-xs text-slate-500">Subject: {form.subject}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 p-2 overflow-auto">
              <iframe
                title="Email Preview"
                srcDoc={previewHtml}
                className="w-full h-[650px] bg-white rounded-xl border border-slate-200"
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirm Bulk Send Modal */}
      {confirmSendOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Confirm Official Email Send</h3>
            <p className="text-sm text-slate-600">
              You are about to send <strong>&quot;{form.subject}&quot;</strong> from{" "}
              <strong>Synapse Edu Hub</strong> to <strong>{selectedIds.size} selected users</strong>.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSendOpen(false)}
                disabled={sendingBulk}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkSend}
                disabled={sendingBulk}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {sendingBulk ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" /> Yes, Send Now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailCampaigns;
