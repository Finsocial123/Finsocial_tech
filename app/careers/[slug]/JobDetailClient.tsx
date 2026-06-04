"use client";

import type React from "react";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Building2,
  Clock,
  MapPin,
  BriefcaseBusiness,
  CheckCircle2,
  X,
  Upload,
  User,
  Phone,
  FileText,
  ArrowRight,
  Mail,
  AlertCircle,
  Send,
  Sparkles,
  Loader2,
} from "lucide-react";
import { EnhancedButton } from "@/components/ui-button";
import { EnhancedInput } from "@/components/enhanced-input";
import { EnhancedTextarea } from "@/components/enhanced-textarea";
import { ConfettiButton } from "@/components/confetti-button";
import type { JobData } from "./types";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phoneNumber: "",
  coverLetter: "",
};

/** Steps that animate sequentially while the API call is in-flight */
const LOADING_STEPS = [
  { icon: FileText, label: "Packaging your resume…" },
  { icon: Send,     label: "Sending your application…" },
  { icon: Sparkles, label: "Almost there…" },
] as const;

// ─────────────────────────────────────────────
// Animated full-screen loading overlay
// ─────────────────────────────────────────────
function SubmissionLoadingOverlay({ name }: { name: string }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStepIndex((prev) =>
        prev < LOADING_STEPS.length - 1 ? prev + 1 : prev,
      );
    }, 1400);
    return () => clearInterval(id);
  }, []);

  const StepIcon = LOADING_STEPS[stepIndex].icon;
  const stepLabel = LOADING_STEPS[stepIndex].label;
  const firstName = name.split(" ")[0] || "there";

  return (
    <motion.div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card rounded-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Outer spinning ring + inner pulsing icon */}
      <div className="relative mb-8">
        <motion.div
          className="w-24 h-24 rounded-full border-4 border-primary/20"
          style={{ borderTopColor: "hsl(var(--primary))" }}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        />
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
        >
          <StepIcon className="h-8 w-8 text-primary" />
        </motion.div>
      </div>

      {/* Step label — slides up on change */}
      <AnimatePresence mode="wait">
        <motion.p
          key={stepIndex}
          className="text-base font-medium text-foreground mb-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {stepLabel}
        </motion.p>
      </AnimatePresence>

      <p className="text-sm text-muted-foreground mb-8">
        Hang tight, {firstName}!
      </p>

      {/* Progress pill dots */}
      <div className="flex items-center gap-2">
        {LOADING_STEPS.map((_, i) => (
          <motion.div
            key={i}
            className="h-2 rounded-full"
            animate={{
              width: i === stepIndex ? 24 : 8,
              backgroundColor:
                i <= stepIndex
                  ? "hsl(var(--primary))"
                  : "hsl(var(--primary) / 0.2)",
            }}
            transition={{ duration: 0.35 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────
export default function JobDetailClient({
  jobData,
  slug,
}: {
  jobData: JobData | null;
  slug: string;
}) {
  const router = useRouter();

  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [triggerConfetti, setTriggerConfetti] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalScrollRef = useRef<HTMLDivElement>(null);

  // Lock body scroll while modal is open

  useEffect(() => {
    if (!showApplicationForm) {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.touchAction = "";
      return;
    }

    const scrollY = window.scrollY;

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    document.documentElement.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    return () => {
      const top = document.body.style.top;

      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
      document.documentElement.style.overflow = "";

      const savedScrollY = top ? Number.parseInt(top || "0", 10) * -1 : 0;
      window.scrollTo(0, savedScrollY);
    };
  }, [showApplicationForm]);

  const stopScrollPropagation = (
    e: React.WheelEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
  ) => {
    e.stopPropagation();
  };

  const openModal = useCallback(() => {
    setFormData(EMPTY_FORM);
    setResumeFile(null);
    setErrors({});
    setSubmitError(null);
    setIsSubmitted(false);
    setTriggerConfetti(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowApplicationForm(true);
  }, []);

  const closeModal = useCallback(() => {
    if (isSubmitting) return;
    setShowApplicationForm(false);
  }, [isSubmitting]);

  if (!jobData) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Job Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The job you&apos;re looking for doesn&apos;t exist or has been
            removed.
          </p>
          <EnhancedButton onClick={() => router.push("/careers")}>
            Back to Careers
          </EnhancedButton>
        </div>
      </div>
    );
  }

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { id, value } = e.target;
      setFormData((prev) => ({ ...prev, [id]: value }));
      setErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [],
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const validTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      if (!validTypes.includes(file.type)) {
        setErrors((prev) => ({ ...prev, resume: "Please upload a PDF or Word document" }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, resume: "File size should be less than 5MB" }));
        return;
      }

      setResumeFile(file);
      setErrors((prev) => {
        if (!prev.resume) return prev;
        const next = { ...prev };
        delete next.resume;
        return next;
      });
    },
    [],
  );

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleRemoveFile = useCallback(() => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const validateForm = useCallback(
    (data: typeof EMPTY_FORM, file: File | null) => {
      const newErrors: Record<string, string> = {};
      if (!data.fullName.trim()) newErrors.fullName = "Full name is required";
      if (!data.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        newErrors.email = "Please enter a valid email address";
      }
      if (!data.phoneNumber.trim()) {
        newErrors.phoneNumber = "Phone number is required";
      } else if (!/^\+?[0-9\s\-()]{8,20}$/.test(data.phoneNumber)) {
        newErrors.phoneNumber = "Please enter a valid phone number";
      }
      if (!file) newErrors.resume = "Resume is required";
      return newErrors;
    },
    [],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const validationErrors = validateForm(formData, resumeFile);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setIsSubmitting(true);
      setSubmitError(null);

      try {
        const body = new FormData();
        body.append("fullName", formData.fullName);
        body.append("email", formData.email);
        body.append("phoneNumber", formData.phoneNumber);
        body.append("coverLetter", formData.coverLetter);
        body.append("position", jobData.title);
        if (resumeFile) body.append("resume", resumeFile);

        const res = await fetch("/api/apply", {
          method: "POST",
          body,
        });

        const data: { message?: string } = await res.json();

        if (!res.ok) {
          throw new Error(data?.message ?? "Failed to submit application");
        }

        // Small pause so the last loading step is visible before the success screen
        await new Promise((r) => setTimeout(r, 600));

        setTriggerConfetti(true);
        setIsSubmitted(true);
        setFormData(EMPTY_FORM);
        setResumeFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "There was a problem submitting your application. Please try again.";
        setSubmitError(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, resumeFile, jobData.title, validateForm],
  );

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="container px-4 md:px-6">
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button
            onClick={() => router.push("/careers")}
            className="inline-flex items-center text-primary hover:underline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Careers
          </button>
        </motion.div>

        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">{jobData.title}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  <span>{jobData.department}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{jobData.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{jobData.type}</span>
                </div>
              </div>
            </div>

            <EnhancedButton size="lg" glowing onClick={openModal}>
              Apply Now
            </EnhancedButton>
          </div>

          <div className="bg-card border-2 border-primary/10 rounded-xl p-6 md:p-8 shadow-sm">
            <h2 className="text-xl font-bold mb-4">About This Role</h2>
            <p className="text-muted-foreground mb-8">{jobData.description}</p>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <BriefcaseBusiness className="mr-2 h-5 w-5 text-primary" />
                  Responsibilities
                </h3>
                <ul className="space-y-3">
                  {jobData.responsibilities.map((item) => (
                    <li key={item} className="flex items-start">
                      <CheckCircle2 className="h-5 w-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center">
                  <CheckCircle2 className="mr-2 h-5 w-5 text-primary" />
                  Requirements
                </h3>
                <ul className="space-y-3">
                  {jobData.requirements.map((item) => (
                    <li key={item} className="flex items-start">
                      <CheckCircle2 className="h-5 w-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {showApplicationForm && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm overscroll-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <div className="flex h-[100dvh] items-start md:items-center justify-center p-4 overflow-hidden">
              <motion.div
                className="bg-card top-11 lg:top-8 relative w-full max-w-2xl rounded-xl shadow-lg border border-white/10 h-[90dvh] max-h-[90dvh] overflow-hidden flex flex-col overscroll-none"
                initial={{ scale: 0.96, opacity: 0, y: 16 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.96, opacity: 0, y: 16 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* ── Loading overlay — mounts over the form while submitting ── */}
                <AnimatePresence>
                  {isSubmitting && (
                    <SubmissionLoadingOverlay name={formData.fullName} />
                  )}
                </AnimatePresence>

                {isSubmitted ? (
                  <div
                    ref={modalScrollRef}
                    onWheel={stopScrollPropagation}
                    onTouchMove={stopScrollPropagation}
                    className="p-8 flex-1  min-h-0 overflow-y-auto overscroll-contain"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 10,
                        delay: 0.2,
                      }}
                      className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                      <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35 }}
                    >
                      <h1 className="text-2xl font-bold mb-4 text-center">
                        Application Submitted Successfully!
                      </h1>
                      <p className="text-muted-foreground mb-8 text-center">
                        Thank you for your interest in joining our team.
                        We&apos;ve received your application and will review it
                        shortly.
                      </p>
                    </motion.div>

                    <div className="flex justify-center">
                      <EnhancedButton onClick={closeModal}>Close</EnhancedButton>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Modal header */}
                    <div className="flex  items-center  justify-between p-6 border-b border-white/10 shrink-0">
                      <h2 className="text-xl lg:text-2xl font-bold">
                        Apply for {jobData.title}
                      </h2>
                      <button
                        type="button"
                        className="p-2 rounded-full hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={closeModal}
                        disabled={isSubmitting}
                        aria-label="Close application form"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Form body — dims while loading overlay is on top */}
                    <motion.div
                      ref={modalScrollRef}
                      onWheel={stopScrollPropagation}
                      onTouchMove={stopScrollPropagation}
                      className="p-6 md:p-8 flex-1 min-h-0 overflow-y-auto overscroll-contain"
                    
                    animate={{ opacity: isSubmitting ? 0.25 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      {submitError && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-md text-red-800 dark:text-red-300 flex items-start"
                        >
                          <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                          <p>{submitError}</p>
                        </motion.div>
                      )}

                      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                        <EnhancedInput
                          id="fullName"
                          type="text"
                          label="Full Name *"
                          icon={<User className="h-4 w-4" />}
                          value={formData.fullName}
                          onChange={handleInputChange}
                          error={errors.fullName}
                          required
                          disabled={isSubmitting}
                        />

                        <EnhancedInput
                          id="email"
                          type="email"
                          label="Email Address *"
                          icon={<Mail className="h-4 w-4" />}
                          value={formData.email}
                          onChange={handleInputChange}
                          error={errors.email}
                          placeholder="your.email@example.com"
                          required
                          disabled={isSubmitting}
                        />

                        <EnhancedInput
                          id="phoneNumber"
                          type="tel"
                          label="Phone Number *"
                          icon={<Phone className="h-4 w-4" />}
                          value={formData.phoneNumber}
                          onChange={handleInputChange}
                          error={errors.phoneNumber}
                          placeholder="+91 98765 43210"
                          required
                          disabled={isSubmitting}
                        />

                        <div className="space-y-2">
                          <label className="text-sm font-medium">
                            Resume Upload *
                          </label>
                          <div
                            className={`border-2 ${
                              errors.resume
                                ? "border-red-500"
                                : resumeFile
                                  ? "border-green-500"
                                  : "border-input"
                            } rounded-md p-4 transition-colors ${
                              isSubmitting
                                ? "opacity-70 cursor-not-allowed"
                                : "cursor-pointer hover:bg-muted/50"
                            }`}
                            onClick={() => !isSubmitting && handleUploadClick()}
                          >
                            <input
                              type="file"
                              ref={fileInputRef}
                              className="hidden"
                              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                              onChange={handleFileChange}
                              disabled={isSubmitting}
                            />
                            {resumeFile ? (
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <FileText className="h-5 w-5 text-green-500 mr-2" />
                                  <span className="text-sm truncate max-w-[250px]">
                                    {resumeFile.name}
                                  </span>
                                </div>
                                {!isSubmitting && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRemoveFile();
                                    }}
                                    className="p-1 rounded-full hover:bg-muted"
                                    aria-label="Remove file"
                                  >
                                    <X className="h-4 w-4 text-muted-foreground" />
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center py-4">
                                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                                <p className="text-sm font-medium">
                                  Click to upload your resume
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  PDF or Word documents (Max 5MB)
                                </p>
                              </div>
                            )}
                          </div>
                          {errors.resume && (
                            <p className="text-xs text-red-500" role="alert">
                              {errors.resume}
                            </p>
                          )}
                        </div>

                        <EnhancedTextarea
                          id="coverLetter"
                          label="Cover Letter (Optional)"
                          value={formData.coverLetter}
                          onChange={handleInputChange}
                          placeholder="Tell us why you're interested in this position and what makes you a great fit..."
                          disabled={isSubmitting}
                        />

                        <div className="flex justify-center mt-4">
                          <ConfettiButton active={triggerConfetti}>
                            <EnhancedButton
                              type="submit"
                              size="lg"
                              className="gap-2 min-w-[200px]"
                              glowing
                              arrowAnimation
                              disabled={isSubmitting}
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Submitting…
                                </>
                              ) : (
                                <>
                                  Submit Application
                                  <ArrowRight className="h-4 w-4" />
                                </>
                              )}
                            </EnhancedButton>
                          </ConfettiButton>
                        </div>
                      </form>
                    </motion.div>
                  </>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}