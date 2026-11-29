/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import CustomDateInput from "../inputs/CustomDateInput";
import { useGitHubDateSync } from "../../../hooks/admin/useGitHubDateSync";

const ProjectDateField = ({ formData, onInputChange, showNotify }) => {
    const { t } = useTranslation();
    const {
        dateSyncStatus,
        hasGitHubRepo,
        runGitHubDateSync,
        handleManualDateChange,
    } = useGitHubDateSync({ formData, onInputChange, showNotify });

    return (
        <div className="space-y-2">
            <label className="block text-sm text-stone-400 font-medium ml-1">
                {t("admin.projects.fields.projectDate")}
            </label>
            <div className="flex items-center gap-2.5">
                <CustomDateInput
                    value={formData.projectDate || ""}
                    onChange={handleManualDateChange}
                />
                {hasGitHubRepo && (
                    <button
                        type="button"
                        disabled={dateSyncStatus === "loading"}
                        onClick={() => runGitHubDateSync({ silent: false })}
                        className={`px-3.5 py-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-60 transition-all shrink-0 cursor-pointer ${
                            dateSyncStatus === "synced"
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                : dateSyncStatus === "error"
                                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                                    : "bg-stone-900 border-white/10 hover:border-additional/40 text-additional"
                        }`}
                    >
                        <Icon
                            icon={
                                dateSyncStatus === "loading"
                                    ? "line-md:loading-twotone-loop"
                                    : dateSyncStatus === "synced"
                                        ? "solar:check-circle-bold"
                                        : dateSyncStatus === "error"
                                            ? "solar:danger-triangle-bold"
                                            : "mdi:github"
                            }
                            width="16"
                        />
                        <span>
                            {dateSyncStatus === "loading"
                                ? t("admin.projects.fields.syncing")
                                : dateSyncStatus === "synced"
                                    ? t("admin.projects.fields.synced")
                                    : dateSyncStatus === "error"
                                        ? t("admin.projects.fields.unavailable")
                                        : t("admin.projects.fields.syncDate")}
                        </span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default ProjectDateField;

