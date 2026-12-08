import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { handleSpotlightMove } from "../utils/spotlight";
import AnimatedContent from "../components/animations/AnimatedContent";
import FadeContent from "../components/animations/FadeContent";
import { handleEnterNavigation } from "../utils/formKeyboard";
import { socialMediaData } from "../utils/socialMediaData";
import { useContactForm } from "../hooks/useContactForm";
import AutoResizeTextarea from "../components/ui/AutoResizeTextarea";
import FormField from "../components/ui/FormField";
import { publicFieldClass } from "../utils/formStyles";
import {
    MAX_CONTACT_EMAIL_LEN,
    MAX_CONTACT_MESSAGE_LEN,
    MAX_CONTACT_NAME_LEN,
} from "../utils/contactValidation";

export default function ContactSection() {
    const { t } = useTranslation();
    const {
        formData,
        honeypot,
        setHoneypot,
        isSubmitting,
        status,
        errors,
        handleFieldChange,
        handleFieldBlur,
        handleSubmit,
    } = useContactForm();
    const resolveError = (key) => (key ? t(`contactSection.errors.${key}`) : "");

    return (
        <section id="contact" className="container mx-auto pt-4 pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-x-12 lg:gap-y-6 items-start">
                {/* Heading & Subtitle */}
                <AnimatedContent direction="horizontal" reverse distance={24} className="lg:col-span-4 flex flex-col space-y-4">
                    <div className="flex items-center w-full">
                        <h1 className="heading text-nowrap text-3xl md:text-3xl lg:text-4xl ml-1">
                            {t("contactSection.title")}
                        </h1>
                        <span className="inline w-full grow h-[0.05rem] bg-gradient-to-r from-stone-400 from-20% to-stone-200/0 ml-4"></span>
                    </div>
                    <p className="text-stone-400 text-lg font-light leading-relaxed">
                        {t("contactSection.subtitle")}
                    </p>
                </AnimatedContent>

                {/* Form (above social links on mobile, right column on desktop) */}
                <FadeContent delay={0.1} className="lg:col-span-8 lg:row-span-2 lg:col-start-5 lg:row-start-1">
                    <form onSubmit={handleSubmit} onKeyDown={handleEnterNavigation} onMouseMove={handleSpotlightMove} noValidate className="bg-stone-900/40 backdrop-blur-xl border border-white/5 rounded-3xl p-8 md:p-10 space-y-6 relative overflow-hidden group">
                        {/* Cursor Spotlight Glow */}
                        <div
                            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            style={{
                                background: "radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(196, 177, 172, 0.10), transparent 75%)",
                            }}
                        />
                        {/* Decorative glows (Coklat Muda / Additional) */}
                        <div className="absolute -top-32 -right-32 w-80 h-80 bg-additional/10 blur-[100px] rounded-full group-hover:bg-additional/20 transition-all duration-1000 pointer-events-none" />
                        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-additional/5 blur-[120px] rounded-full group-hover:bg-additional/15 transition-all duration-1000 pointer-events-none" />
                        
                        <div className="sr-only" aria-hidden="true">
                            <label htmlFor="contact-website">Website</label>
                            <input
                                id="contact-website"
                                type="text"
                                tabIndex={-1}
                                autoComplete="off"
                                value={honeypot}
                                onChange={(e) => setHoneypot(e.target.value)}
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                                label={t("contactSection.nameLabel")}
                                required
                                error={resolveError(errors.name)}
                            >
                                <input
                                    type="text"
                                    value={formData.name}
                                    maxLength={MAX_CONTACT_NAME_LEN}
                                    aria-invalid={Boolean(errors.name)}
                                    placeholder={t("contactSection.namePlaceholder")}
                                    onChange={(e) => handleFieldChange("name", e.target.value)}
                                    onBlur={() => handleFieldBlur("name")}
                                    className={publicFieldClass(Boolean(errors.name))}
                                />
                            </FormField>
                            <FormField
                                label={t("contactSection.emailLabel")}
                                required
                                error={resolveError(errors.email)}
                            >
                                <input
                                    type="email"
                                    value={formData.email}
                                    maxLength={MAX_CONTACT_EMAIL_LEN}
                                    aria-invalid={Boolean(errors.email)}
                                    placeholder={t("contactSection.emailPlaceholder")}
                                    onChange={(e) => handleFieldChange("email", e.target.value)}
                                    onBlur={() => handleFieldBlur("email")}
                                    className={publicFieldClass(Boolean(errors.email))}
                                />
                            </FormField>
                        </div>

                        <FormField
                            label={t("contactSection.messageLabel")}
                            required
                            error={resolveError(errors.message)}
                            counter={`${formData.message.length}/${MAX_CONTACT_MESSAGE_LEN}`}
                        >
                            <AutoResizeTextarea
                                rows={5}
                                maxLength={MAX_CONTACT_MESSAGE_LEN}
                                aria-invalid={Boolean(errors.message)}
                                value={formData.message}
                                placeholder={t("contactSection.messagePlaceholder")}
                                onChange={(e) => handleFieldChange("message", e.target.value)}
                                onBlur={() => handleFieldBlur("message")}
                                className={publicFieldClass(Boolean(errors.message), "py-4 px-4")}
                            />
                        </FormField>

                        <button 
                            disabled={isSubmitting}
                            type="submit"
                            className="w-full relative overflow-hidden group/btn bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 text-white font-medium py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
                        >
                            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
                            <div className="relative flex items-center justify-center gap-2">
                                {isSubmitting ? (
                                    <>
                                        <Icon icon="line-md:loading-twotone-loop" width="24" />
                                        <span>{t("contactSection.sending")}</span>
                                    </>
                                ) : (
                                    <>
                                        <span>{t("contactSection.sendButton")}</span>
                                        <Icon icon="solar:plain-2-bold" width="22" className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                                    </>
                                )}
                            </div>
                        </button>

                        {status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 bg-green-400/10 p-4 rounded-xl animate-in slide-in-from-bottom-2 duration-300">
                                <Icon icon="solar:check-circle-broken" width="20" />
                                <span className="text-sm font-Archivo">{t("contactSection.success")}</span>
                            </div>
                        )}
                        {(status === "error" || status === "cooldown") && (
                            <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-4 rounded-xl animate-in slide-in-from-bottom-2 duration-300">
                                <Icon icon="solar:danger-broken" width="20" />
                                <span className="text-sm font-Archivo">
                                    {status === "cooldown" ? t("contactSection.errors.cooldown") : t("contactSection.error")}
                                </span>
                            </div>
                        )}
                    </form>
                </FadeContent>

                {/* Social Media Links (after form on mobile, below subtitle on desktop) */}
                <div className="lg:col-span-4 lg:col-start-1 flex flex-col space-y-4 pt-2">
                    {socialMediaData.map((item, idx) => (
                        <AnimatedContent
                            key={item.href}
                            direction="horizontal"
                            reverse
                            distance={16}
                            delay={0.12 + idx * 0.1}
                        >
                            <div className="flex items-center gap-4 text-secondary group">
                                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-additional/30 transition-all duration-300 shrink-0">
                                    <Icon icon={item.contactIcon || item.icon} className="group-hover:text-additional transition-colors" width="24" />
                                </div>
                                <a
                                    href={item.href}
                                    target={item.external ? "_blank" : undefined}
                                    rel={item.external ? "noreferrer" : undefined}
                                    className="font-Archivo hover:text-white transition-colors truncate"
                                >
                                    {item.handle || item.label}
                                </a>
                            </div>
                        </AnimatedContent>
                    ))}
                </div>
            </div>
        </section>
    );
}
