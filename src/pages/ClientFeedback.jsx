import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { useClientFeedback } from "../hooks/useClientFeedback";
import ClientFeedbackForm from "../components/feedback/ClientFeedbackForm";
import ClientFeedbackState from "../components/feedback/ClientFeedbackState";
import DropdownLanguages from "../components/DropdownLanguages";
import ProtectedImage from "../components/ui/ProtectedImage";

const ClientFeedback = () => {
    const { token } = useParams();
    const { t, i18n } = useTranslation();
    const {
        status,
        project,
        form,
        errors,
        submitErrorKey,
        submitting,
        updateField,
        blurField,
        submitFeedback,
        retryLoad,
    } = useClientFeedback(token);

    const isId = i18n.language?.startsWith("id");
    const projectName = isId
        ? (project?.name_id || project?.name_en || project?.title || "")
        : (project?.name_en || project?.name_id || project?.title || "");

    return (
        <div className="min-h-screen bg-stone-950 text-stone-100 font-Archivo flex flex-col items-center justify-center px-4 py-10 sm:px-6">
            <div className="w-full max-w-2xl space-y-8">
                <div className="flex items-center justify-between">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-sm text-stone-300 hover:text-white transition-colors"
                    >
                        <Icon icon="solar:arrow-left-linear" width="16" />
                        <span>{t("clientFeedback.backHome")}</span>
                    </Link>
                    <DropdownLanguages />
                </div>

                {status === "ready" ? (
                    <div className="space-y-8">
                        {project?.thumbnail && (
                            <ProtectedImage
                                src={project.thumbnail}
                                alt={projectName || "Project preview"}
                                autoFit
                                wrapperClassName="w-full aspect-video rounded-2xl overflow-hidden bg-stone-900 border border-white/10"
                                className="w-full h-full object-cover"
                            />
                        )}

                        <div className="space-y-3">
                            <h1 className="text-3xl sm:text-4xl font-medium text-white leading-tight">
                                {projectName
                                    ? t("clientFeedback.titleWithProject", { project: projectName })
                                    : t("clientFeedback.title")}
                            </h1>
                            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                                {t("clientFeedback.subtitle")}
                            </p>
                        </div>

                        <ClientFeedbackForm
                            form={form}
                            errors={errors}
                            submitErrorKey={submitErrorKey}
                            submitting={submitting}
                            onChange={updateField}
                            onBlur={blurField}
                            onSubmit={submitFeedback}
                        />
                    </div>
                ) : (
                    <ClientFeedbackState status={status} onRetry={retryLoad} />
                )}
            </div>
        </div>
    );
};

export default ClientFeedback;
